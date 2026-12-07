"""Validate private CLF expansion batches and append them without changing existing records."""
import argparse
import collections
import hashlib
import json
import pathlib
import re
import shutil
import unicodedata

DOMAINS = {"Cloud concepts": 720, "Security and compliance": 900,
           "Technology and services": 1020, "Costs and billing": 360}


def normalized(text):
    return " ".join(re.findall(r"\w+", unicodedata.normalize("NFKC", text).casefold()))


def merge(bank, batches):
    existing = {(q["id"], q["locale"]): q for q in bank}
    stems = {normalized(q["text"]): q["id"] for q in bank if q["locale"] == "en" and "CLF-C02" in q["tracks"]}
    seen = set()
    additions = []
    for q in batches:
        key = (q["id"], q["locale"])
        assert key not in seen, f"Duplicate in batches: {key}"
        seen.add(key)
        assert re.fullmatch(r"aws:clf-exp-\d{4}", q["id"]), key
        assert q["module"] == "aws" and q["locale"] == "en" and q["version"] == "1", key
        assert set(q["tracks"]) == {"CLF-C02"} and q["tracks"]["CLF-C02"] in DOMAINS, key
        assert all(q[field].strip() for field in ("text", "topic", "subtopic", "explanation")), key
        assert q["difficulty"] in {"easy", "medium", "hard"}, key
        assert q["source"].startswith(("https://docs.aws.amazon.com/", "https://aws.amazon.com/")), key
        options = q["options"]
        ids = [o["id"] for o in options]
        assert len(options) >= 4 and len(set(ids)) == len(ids), key
        assert all(o["text"].strip() for o in options) and len({normalized(o["text"]) for o in options}) == len(ids), key
        correct = q["correct"]
        assert correct and len(set(correct)) == len(correct) and set(correct) < set(ids), key
        assert (q["type"] == "single" and len(correct) == 1) or (q["type"] == "multiple" and len(correct) >= 2 and len(options) >= 5), key
        if key in existing:
            assert existing[key] == q, f"Existing question differs: {key}"
            continue
        assert not any(i == q["id"] for i, _ in existing), key
        stem = normalized(q["text"])
        assert stem not in stems, f"Duplicate stem: {q['id']} and {stems.get(stem)}"
        stems[stem] = q["id"]
        existing[key] = q
        additions.append(q)
    merged = bank + additions
    counts = collections.Counter(q["tracks"]["CLF-C02"] for q in merged if q["locale"] == "en" and "CLF-C02" in q["tracks"])
    assert all(counts[d] <= limit for d, limit in DOMAINS.items()), counts
    return merged, counts, len(additions)



def write_private_index(directory, files, batches):
    data = {"certification": "CLF-C02", "targetEnglishIds": 3000,
            "baselineEnglishIds": 1000, "authoredEnglishIds": len(batches),
            "files": {f.name: {"count": len(json.loads(f.read_text())),
                              "sha256": hashlib.sha256(f.read_bytes()).hexdigest()} for f in files}}
    # Produce eight balanced reading packages only when the complete expansion exists.
    expected = {"Cloud concepts": 480, "Security and compliance": 600,
                "Technology and services": 680, "Costs and billing": 240}
    grouped = {domain: sorted((q for q in batches if q["tracks"]["CLF-C02"] == domain),
                              key=lambda q: q["id"]) for domain in expected}
    if all(len(grouped[d]) == n for d, n in expected.items()):
        packages = directory / "lots"
        packages.mkdir(exist_ok=True)
        data["lots"] = {}
        for i in range(8):
            records = [q for d, n in expected.items()
                       for q in grouped[d][i * (n // 8):(i + 1) * (n // 8)]]
            file = packages / f"lot-{i+1:02d}.json"
            file.write_text(json.dumps(records, indent=2, ensure_ascii=False) + "\n")
            data["lots"][file.name] = {"count": len(records),
                                      "sha256": hashlib.sha256(file.read_bytes()).hexdigest()}
    (directory / "manifest.json").write_text(json.dumps(data, indent=2) + "\n")
    lines = ["# Cloud Practitioner — ampliación: preguntas originales", "",
             f"**{len(batches)} preguntas nuevas.** Formato de lectura; JSON es la fuente normalizada.", ""]
    for q in sorted(batches, key=lambda q: q["id"]):
        lines += [f"## {q['id']} · {q['tracks']['CLF-C02']}", "", q["text"], ""]
        for i, option in enumerate(q["options"]):
            lines.append(f"- {chr(65+i)}. {option['text']}")
        letters = [chr(65+i) for i, o in enumerate(q["options"]) if o["id"] in q["correct"]]
        lines += ["", "**Correcta(s):** " + ", ".join(letters), "", q["explanation"], "",
                  f"[Referencia AWS]({q['source']})", ""]
    (directory / "questions-readable.md").write_text("\n".join(lines) + "\n")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true", help="Append validated batches and update the digest")
    parser.add_argument("--root", type=pathlib.Path, default=pathlib.Path("questions"))
    args = parser.parse_args()
    bank_path = args.root / "aws.json"
    manifest_path = args.root / "manifest.json"
    raw = bank_path.read_bytes()
    manifest = json.loads(manifest_path.read_text())
    assert hashlib.sha256(raw).hexdigest() == manifest["aws.json"], "Existing AWS catalog digest mismatch"
    bank = json.loads(raw)
    directory = args.root / "expansions" / "clf-c02"
    files = sorted(directory.glob("batch-*.json"))
    assert files, "No private batches found"
    batches = sorted((q for f in files for q in json.loads(f.read_text())), key=lambda q: q["id"])
    merged, counts, added = merge(bank, batches)
    print("Validated source questions:", len(batches), "new:", added)
    print("CLF EN:", sum(counts.values()), dict(counts))
    if args.apply and added:
        encoded = (json.dumps(merged, ensure_ascii=False, indent=2) + "\n").encode()
        manifest["aws.json"] = hashlib.sha256(encoded).hexdigest()
        # Retain a private recovery copy of the previous catalog and its manifest.
        backup = directory / "backups" / hashlib.sha256(raw).hexdigest()[:16]
        backup.mkdir(parents=True, exist_ok=True)
        shutil.copy2(bank_path, backup / "aws.json")
        shutil.copy2(manifest_path, backup / "manifest.json")
        staged_bank = bank_path.with_suffix(".json.tmp")
        staged_manifest = manifest_path.with_suffix(".json.tmp")
        staged_bank.write_bytes(encoded)
        staged_manifest.write_text(json.dumps(manifest, indent=2) + "\n")
        staged_bank.replace(bank_path)
        staged_manifest.replace(manifest_path)
        print("Consolidated private catalog and manifest updated")
    if args.apply:
        write_private_index(directory, files, batches)


if __name__ == "__main__":
    main()
