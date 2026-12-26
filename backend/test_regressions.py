import unittest
from pathlib import Path

import joblib
import numpy as np

from explanation import explain
from ptb_labels import diagnosis, load_labels, training_records
from tempfile import TemporaryDirectory


class RegressionTests(unittest.TestCase):
    def test_diagnosis(self):
        for reason, expected in [("Healthy control", "NORM"), ("Myocardial infarction", "MI"),
                                 ("Cardiomyopathy", None), ("n/a", None)]:
            self.assertEqual(diagnosis("# Reason for admission: " + reason), expected)
        self.assertIsNone(diagnosis("s0420_re 15 1000"))

    def test_patient_folds(self):
        labels = load_labels()
        self.assertEqual(len(labels), 448)
        with TemporaryDirectory() as directory:
            for record in [*labels, "unannotated"]:
                (Path(directory) / (record + ".csv")).touch()
            groups = {}
            for path, label, fold in training_records(directory):
                patient, expected = labels[path.stem]
                self.assertEqual(label, expected)
                self.assertEqual(groups.setdefault(patient, fold), fold)
            self.assertEqual(len(list(training_records(directory, one_per_patient=True))), len(groups))

    def test_unified_features(self):
        from train_ecg_unified import extract_signal_features
        signal = np.arange(10).reshape(5, 2)
        features = np.array(extract_signal_features(signal))
        self.assertEqual(features.shape, (120,))
        self.assertTrue(np.isfinite(features).all())
        self.assertTrue((features[20:] == 0).all())
        np.testing.assert_allclose(features[[0, 2, 3, 4, 7, 8, 9, 10]], [4, 0, 8, 4, 2, 6, 8, 5])

    def test_contributions(self):
        for name in ("stacking_ensemble", "xgboost", "random_forest", "lightgbm"):
            model = joblib.load(Path(__file__).parent / "models" / (name + ".pkl"))
            x = np.linspace(-1, 1, 13)[None, :]
            x[0, 5] = 0  # Same as the reference, so this contribution must be zero.
            pos = list(model.classes_).index(1)
            probability = model.predict_proba(x)[0, pos]
            result = explain(model, x, pos, probability)
            self.assertAlmostEqual(result["baseline"] + sum(result["contributions"].values()), probability, places=6)
            self.assertAlmostEqual(result["contributions"]["Fasting blood sugar"], 0, places=12)


if __name__ == "__main__":
    unittest.main()
