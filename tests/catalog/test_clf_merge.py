import importlib.util
import pathlib
import unittest

path = pathlib.Path(__file__).resolve().parents[2] / "scripts" / "merge-clf-batches.py"
spec = importlib.util.spec_from_file_location("merge_clf", path)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


def question(id="aws:clf-exp-0001", text="Example question?"):
    return dict(id=id, version="1", module="aws", locale="en",
                tracks={"CLF-C02": "Cloud concepts"}, topic="Cloud", subtopic="Test",
                difficulty="easy", type="single", text=text,
                options=[dict(id=str(i), text=f"Option {i}") for i in range(4)],
                correct=["0"], explanation="Example explanation.",
                source="https://docs.aws.amazon.com/example")


class MergeTests(unittest.TestCase):
    def test_append_preserves_legacy_and_idempotence(self):
        legacy = dict(question("aws:legacy"), tracks={"SAA-C03": "Design Secure Architectures"})
        bank, counts, added = module.merge([legacy], [question()])
        self.assertEqual(bank, [legacy, question()])
        self.assertEqual(added, 1)
        self.assertEqual(counts["Cloud concepts"], 1)
        self.assertEqual(module.merge(bank, [question()])[2], 0)

    def test_reject_conflicts(self):
        with self.assertRaises(AssertionError):
            module.merge([question()], [question(text="Changed?")])
        with self.assertRaises(AssertionError):
            module.merge([question()], [question("aws:clf-exp-0002")])
        with self.assertRaises(AssertionError):
            module.merge([], [dict(question(), correct=["99"])])


if __name__ == "__main__":
    unittest.main()
