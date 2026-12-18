from unittest import TestCase
from ml_lab.dataset import rows
from ml_lab.train import train_and_evaluate


class FitDoesNotSeeHoldout(TestCase):
    def test_holdout_values_do_not_shift_training_imputation(self):
        experiment = train_and_evaluate(rows(), "2026-05-06")
        self.assertEqual(experiment["transform"]["center"], 3.5)
