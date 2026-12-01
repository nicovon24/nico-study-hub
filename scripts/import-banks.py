"""Import only JSON data from legacy HTML; never evaluate scripts."""
import argparse
import collections
import json
import pathlib
import hashlib
import re

def blocks(path):
    return [json.loads(x) for x in re.findall(r'<script[^>]*type="application/json"[^>]*>(.*?)</script>', path.read_text(), re.S)]

def import_all(source, target):
    target.mkdir(parents=True, exist_ok=True)
    names = {
        "CLF-C02": ["Cloud concepts","Security and compliance","Technology and services","Costs and billing"],
        "AIF-C01": ["Fundamentals of AI and ML","Fundamentals of generative AI","Applications of foundation models","Responsible AI","Security, compliance and governance"],
        "SAA-C03": ["Design Secure Architectures","Design Resilient Architectures","Design High-Performing Architectures","Design Cost-Optimized Architectures"],
    }
    bank = []
    def add(module, id, version, locale, tracks, topic, subtopic, difficulty, text, options, correct, explanation, ref, **extra):
        ids = [o["id"] for o in options]
        assert len(ids) == len(set(ids)) and (not ids or len(ids) >= 2), id
        assert all(o["text"].strip() for o in options) and len({o["text"].strip() for o in options}) == len(options), id
        assert (not ids and not correct) or (correct and len(correct) == len(set(correct)) and set(correct) <= set(ids)), id
        assert text.strip() and explanation.strip(), id
        bank.append(dict(module=module,id=f"{module}:{id}",version=str(version),locale=locale,tracks=tracks,topic=topic,subtopic=subtopic,difficulty=difficulty,type="flashcard" if not options else "single" if len(correct)==1 else "multiple",text=text,options=options,correct=correct,explanation=explanation,source=ref,**extra))
    for d in blocks(source/"AWS_Practice_Cloud_AI_SAA.html")[:3]+blocks(source/"AWS_Practice.html")[:1]:
        track=d["exam"]; locale=d.get("language","es")
        for q in d["questions"]:
            add("aws",q["id"],q["version"],locale,{track:names[track][q["domain"]-1]},q["topic"],q.get("concept"),None,q["text"],q["options"],q["correct"],q["explanation"],q["source"],scenarioGroup=q.get("scenarioGroup"),sourceVersion=d["version"])
    dev=["Agents and Workflows","Applications and Integration","Claude Code","Eval, Testing, and Debugging","Model Selection and Optimization","Prompt and Context Engineering","Security and Safety","Tools and MCP"]
    arch=["Agentic Architecture & Orchestration","Tool Design & MCP Integration","Claude Code Configuration & Workflows","Prompt Engineering & Structured Output","Context Management & Reliability"]
    for q in blocks(source/"Claude_Practice_Developer_Architect.html")[0]:
        tracks={}
        if q.get("dev"): tracks["developer"]=dev[q["dev"]-1]
        if q.get("arch"): tracks["architect"]=arch[q["arch"]-1]
        add("claude",q["id"],1,"en",tracks,tracks.get("developer") or tracks["architect"],None,None,q["question"],[dict(id=str(i),text=v) for i,v in enumerate(q["options"])],[str(i) for i in q["correct"]],q["explanation"],q["source"])
    raw=(source/"Interview_Prep_Nico.html").read_text().split("const bank=",1)[1]
    interviews,_=json.JSONDecoder().raw_decode(raw)
    topics=list(dict.fromkeys(q["topic"] for q in interviews))
    backend=set(topics[:10]+["Testing & Debugging","DevOps & Terraform","AWS & Cloud","Behavioral & English"])
    ai=set(["JavaScript & Node.js","Databases & SQL","Architecture","Distributed Systems","Performance & Observability","Security & Authentication","System Design","AI Engineering","Agents & MCP","DevOps & Terraform","AWS & Cloud","Testing & Debugging","Behavioral & English"])
    for q in interviews:
        t=q["topic"]; tracks={"general":t,"fde":t}
        if t in backend: tracks["backend"]=t
        if t not in {"AI Engineering","Agents & MCP","FDE & Customer Delivery"}: tracks["fullstack"]=t
        if t in ai: tracks["ai"]=t
        add("interviews",q["id"],1,"en",tracks,t,q["sub"],q["level"],q["q"],[dict(id=str(i),text=v) for i,v in enumerate([q["a"]]+q["wrong"])] if q["wrong"] else [],["0"] if q["wrong"] else [],q["a"],q["source"],priority=q["priority"])
    keys=[(q["id"],q["locale"]) for q in bank]
    assert len(keys)==len(set(keys))
    for module in ["aws","claude","interviews"]:
        subset=[q for q in bank if q["module"]==module]
        (target/f"{module}.json").write_text(json.dumps(subset,ensure_ascii=False,indent=2)+"\n")
    maps=blocks(source/"AWS_Practice_Cloud_AI_SAA.html")[3]
    for m in maps: m.pop("svg",None)
    (target/"aws-maps.json").write_text(json.dumps(maps,ensure_ascii=False,indent=2)+"\n")
    manifest={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(target.glob("*.json")) if p.name!="manifest.json"}
    (target/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")
    print("Unique question IDs:",len({q["id"] for q in bank}),"Localized instances:",len(bank))
    print("Module/locale:",dict(collections.Counter(f'{q["module"]}/{q["locale"]}' for q in bank)))

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--source",type=pathlib.Path,required=True)
    parser.add_argument("--target",type=pathlib.Path,default=pathlib.Path("questions"))
    args=parser.parse_args()
    import_all(args.source,args.target)
