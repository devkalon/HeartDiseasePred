| Parameter | Unit / Input Type | Profile 1: Normal / Low Risk | Profile 2: Borderline / Moderate | Profile 3: Acute / High Risk |
| --- | --- | --- | --- | --- |
| Age | Years | `35` | `52` | `68` |
| Sex | Radio | `Female` (`0`) | `Male` (`1`) | `Male` (`1`) |
| Chest Pain Type | Dropdown | `Typical Angina` (`1`) | `Atypical Angina` (`2`) | `Asymptomatic` (`4`) |
| Resting Blood Pressure | mm Hg | `115` | `138` | `170` |
| Serum Cholesterol | mg/dL | `175` | `230` | `295` |
| Fasting Blood Sugar | Radio | `< 120 mg/dL` (`0`) | `< 120 mg/dL` (`0`) | `> 120 mg/dL` (`1`) |
| Resting ECG | Dropdown | `Normal` (`0`) | `ST-T Abnormality` (`1`) | `LV Hypertrophy` (`2`) |
| Maximum Heart Rate | BPM | `168` | `142` | `105` |
| Exercise Induced Angina | Radio | `No` (`0`) | `No` (`0`) | `Yes` (`1`) |
| Oldpeak (ST Depression) | mm | `0.0` | `1.2` | `3.4` |
| ST Slope | Dropdown | `Upsloping` (`1`) | `Flat` (`2`) | `Downsloping` (`3`) |
| Expected Model Output | Predicted Risk | Low Risk (< 8%) | Moderate Risk (~45–55%) | Critical Risk (> 90%) |
| Clinical Diagnosis | Disease Status | Negative (`0`) | Borderline Suspicion | Positive (`1`) |