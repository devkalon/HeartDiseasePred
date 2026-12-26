"""Build a minimal label index from official PTB Diagnostic WFDB headers."""
import json
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from random import Random
from time import sleep
from urllib.request import urlopen

SOURCE = "https://physionet.org/files/ptbdb/1.0.0/"
INDEX = Path(__file__).with_name("ptb_labels.json")


def diagnosis(header):
    reasons = [line.split(":", 1)[1].strip().lower() for line in header.splitlines()
               if line.lower().startswith("# reason for admission:")]
    if len(reasons) != 1:
        return None
    return {"healthy control": "NORM", "myocardial infarction": "MI"}.get(reasons[0])


def fetch(path):
    for attempt in range(4):
        try:
            with urlopen(SOURCE + path, timeout=20) as response:
                return response.read().decode("latin1")
        except OSError:
            if attempt == 3:
                raise
            sleep(2 ** attempt)


def read_record(path):
    if not re.fullmatch(r"patient[0-9]{3}/s[0-9]{4}[a-z_]+", path):
        raise ValueError(path)
    patient, record = path.split("/")
    header = fetch(path + ".hea")
    if header.split()[0] != record:
        raise ValueError(path)
    return record, [patient, diagnosis(header)]


def load_labels():
    records = json.loads(INDEX.read_text())["records"]
    return {record: (patient, label) for record, (patient, label) in records.items()
            if label in ("NORM", "MI")}


def training_records(directory, *, one_per_patient=False):
    # Stable folds group all recordings for a subject, even with a sample cap.
    labels = load_labels()
    files = sorted(Path(directory).glob("*.csv"))
    Random(42).shuffle(files)
    seen = set()
    for path in files:
        if path.stem not in labels:
            continue
        patient, label = labels[path.stem]
        if one_per_patient and patient in seen:
            continue
        seen.add(patient)
        bucket = Random(patient).randrange(10)
        yield path, label, 10 if bucket == 0 else 9 if bucket == 1 else 1


if __name__ == "__main__":
    paths = fetch("RECORDS").splitlines()
    with ThreadPoolExecutor(max_workers=4) as pool:
        records = dict(pool.map(read_record, paths))
    if len(records) != 549 or {label for _, label in records.values()} != {None, "NORM", "MI"}:
        raise ValueError("Unexpected PTB index or diagnosis format")
    INDEX.write_bytes(json.dumps({"source": SOURCE, "records": dict(sorted(records.items()))}, indent=2).encode())
