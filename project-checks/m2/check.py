from unittest import TestCase
from ml_lab.dataset import fixture
from ml_lab.registry import Registry
from ml_lab.serve import Scorer


class ServingRequiresItsOwnSchema(TestCase):
    def test_an_incompatible_request_waits_for_a_compatible_model(self):
        config = fixture("registry")
        scorer = Scorer(Registry(config["versions"], config["active"]))
        with self.assertRaisesRegex(ValueError, "schema"):
            scorer.predict("dispatch-v1", {"package_count": 7})
        self.assertEqual(scorer.attempts, [])
