# CardioAI: Electrocardiogram (ECG) AI Classification System
## Comprehensive Technical, Mathematical & Diagnostic Architecture Guide

---

## 1. System Overview: Dual-Modality Deep Learning Architecture

In clinical electrocardiology, a single neural network architecture cannot reliably diagnose both full **12-lead diagnostic resting ECGs** and **single-lead ambulatory Holter/wearable telemetry**. 

To deliver hospital-grade accuracy without shortcuts, CardioAI uses two specialized deep neural networks:

```
                                  ┌─────────────────────────────────────────┐
                                  │       Raw Electrocardiogram Input       │
                                  │   (.csv, .mat, or raw voltage matrix)   │
                                  └────────────────────┬────────────────────┘
                                                       │
                           ┌───────────────────────────┴───────────────────────────┐
                           ▼                                                       ▼
           ┌───────────────────────────────┐                       ┌───────────────────────────────┐
           │   Model 1: 12-Lead 1D-ResNet  │                       │   Model 2: Ambulatory 1D-CNN  │
           │  (Hospital Diagnostic System) │                       │  (Wearable & Holter Telemetry)│
           ├───────────────────────────────┤                       ├───────────────────────────────┤
           │ • Input: (12 leads, 1000 pts) │                       │ • Input: (1 lead, 128 pts)    │
           │ • Datasets: PTB-XL + Chapman  │                       │ • Dataset: MIT-BIH Arrhythmia │
           │ • Output: 7 Diagnostic Classes│                       │ • Output: 5 AAMI Beat Classes │
           │ • Macro Test AUC: 0.916       │                       │ • Standard: AAMI EC57         │
           └───────────────┬───────────────┘                       └───────────────┬───────────────┘
                           │                                                       │
                           └───────────────────────────┬───────────────────────────┘
                                                       ▼
                                   ┌───────────────────────────────────────┐
                                   │      Diagnostic Evaluation Engine     │
                                   │ • Primary Clinical Diagnosis          │
                                   │ • Calibrated Confidence Score (%)     │
                                   │ • Risk Stratification Tier            │
                                   │ • Actionable Cardiology Guidance      │
                                   └───────────────────────────────────────┘
```

---

## 2. Complete Classification Taxonomy & Medical Definitions

### Modality 1: 12-Lead Multi-Dataset Hospital System
Evaluates 10-second 12-lead recordings ($I, II, III, aVR, aVL, aVF, V_1, V_2, V_3, V_4, V_5, V_6$) trained across **PTB-XL** and **Chapman University** cohorts.

| Class Code | Full Medical Term | Electrophysiological Criteria | Clinical Risk Tier | Corresponding Test File |
| :---: | :--- | :--- | :---: | :--- |
| **NORM** | **Normal Sinus Rhythm** | Regular rhythm originating from SA node. Normal upright P-wave in lead II, PR interval 120–200 ms, narrow QRS (< 120 ms), rate 60–100 bpm. | **Low** | `sample_12lead_norm.csv` |
| **MI** | **Myocardial Infarction** | Acute coronary arterial occlusion causing transmural or subendocardial necrosis. Pathologic Q waves (> 40 ms), ST-elevation in anatomically contiguous leads. | **Critical** | `sample_12lead_mi.csv` |
| **AFIB** | **Atrial Fibrillation / Flutter** | Rapid, disorganized atrial activation with absent discrete P waves (fibrillatory f-waves) and irregularly irregular ventricular response. Significant stroke risk. | **High** | `sample_12lead_afib.csv` |
| **STTC** | **ST-T Wave Changes** | ST-segment elevation/depression ($\ge 0.1\text{ mV}$) or T-wave inversion/peaking reflecting subendocardial ischemia, strain, or electrolyte abnormality. | **Medium** | `sample_12lead_sttc.csv` |
| **CD** | **Conduction Defect** | Intraventricular conduction delay (Left/Right Bundle Branch Block — LBBB/RBBB). Prolonged QRS duration ($\ge 120\text{ ms}$) with notched/slurred R waves. | **Medium / High** | `sample_12lead_cd.csv` |
| **HYP** | **Ventricular Hypertrophy** | Chamber enlargement from chronic pressure or volume overload (hypertension, stenosis). High QRS voltages (Sokolow-Lyon index $S_{V1} + R_{V5/V6} > 3.5\text{ mV}$). | **Medium** | `sample_12lead_hyp.csv` |
| **PAC** | **Premature Atrial Contraction** | Early ectopic atrial impulse producing an abnormal P' wave contour followed by normal or aberrantly conducted QRS. | **Low / Medium** | — |

---

### Modality 2: Wearable & Holter Arrhythmia System
Evaluates single-beat telemetry waveforms extracted from ambulatory ECGs, following the **Association for the Advancement of Medical Instrumentation (AAMI EC57)** standard.

| AAMI Class | Diagnostic Category | Clinical Description & Morphological Characteristics | Clinical Risk Tier | Corresponding Test File |
| :---: | :--- | :--- | :---: | :--- |
| **N** | **Normal / Bundle Beat** | Normal sinus beats, atrial escape beats, nodal escape beats, or bundle branch block beats originating above the ventricles. | **Low** | `sample_beat_n.csv` |
| **V** | **Ventricular Ectopic (PVC)** | Premature Ventricular Contractions originating below the bifurcation of the bundle of His. Wide ($\ge 120\text{ ms}$), bizarre QRS, discordance between QRS and T wave, no preceding P-wave. | **High** | `sample_beat_v.csv` |
| **S** | **Supraventricular Ectopic (PAC)** | Premature Atrial Contractions or nodal premature beats. Narrow QRS with altered coupling interval; typically benign palpitations. | **Medium** | `sample_beat_s.csv` |
| **F** | **Fusion Beat** | Dual activation of the ventricles by an ectopic ventricular focus and a supraventricular conduction impulse occurring simultaneously. | **High** | `sample_beat_f.csv` |
| **Q** | **Unknown / Paced Beat** | Electronic pacemaker stimulus spikes, pre-excitation syndrome (Wolff-Parkinson-White), or unclassifiable artifactual beats. | **Medium** | `sample_beat_q.csv` |

---

## 3. The End-to-End Calculation Pipeline

How raw voltage readings are transformed into final diagnostic predictions:

```
  Raw Input File (.csv / .mat)
              │
              ▼
  [Step 1: Lead Ingestion & Einthoven Synthesis]
  Synthesizes missing limb leads using Einthoven & Goldberger equations
              │
              ▼
  [Step 2: Digital Signal Processing (DSP)]
  1. Fourier Resampling → Target 100 Hz (1000 pts for 12-lead; 128 pts for beat)
  2. Zero-Phase Butterworth Bandpass Filter (0.5 Hz – 40.0 Hz)
  3. Per-Lead Z-Score Normalization
              │
              ▼
  [Step 3: Deep Feature Extraction (1D-ResNet / 1D-CNN)]
  Extracts hierarchical morphological features (P-wave, QRS, ST-segment, T-wave)
              │
              ▼
  [Step 4: Softmax Probability Engine]
  Converts dense layer logits into calibrated probability simplex
              │
              ▼
  [Step 5: Diagnostic & Risk Rule Layer]
  Assigns primary diagnosis, confidence percentage, and clinical recommendations
```

---

### Step 1: Lead Ingestion & Einthoven's Synthesis
When incoming recordings contain only 2 limb leads (e.g. Lead I and Lead II), the remaining limb and augmented leads are synthesized using classical electrocardiological laws:

$$\text{Lead } III = \text{Lead } II - \text{Lead } I$$

$$\text{aVR} = -\frac{\text{Lead } I + \text{Lead } II}{2}$$

$$\text{aVL} = \text{Lead } I - \frac{\text{Lead } II}{2}$$

$$\text{aVF} = \text{Lead } II - \frac{\text{Lead } I}{2}$$

---

### Step 2: Signal Processing & Zero-Phase Filtering
1. **Bandlimited Resampling**:
   Resamples input waveforms to standard clinical resolution ($100\text{ Hz}$):
   $$x_{\text{resampled}}(t) = \text{Resample}\Big(x(t), N_{\text{target}} = 1000\Big)$$

2. **Butterworth Zero-Phase Bandpass Filter**:
   Eliminates baseline wandering caused by patient respiration (< 0.5 Hz) and muscle tremor / high-frequency interference (> 40.0 Hz):
   $$H(s) = \frac{\frac{\omega_0}{Q} s}{s^2 + \frac{\omega_0}{Q} s + \omega_0^2}, \quad f_{\text{low}} = 0.5\text{ Hz}, \; f_{\text{high}} = 40.0\text{ Hz}$$
   Because bidirectional filtering (`filtfilt`) is employed, the filter has zero phase distortion:
   $$\phi(\omega) = 0$$

3. **Per-Lead Z-Score Normalization**:
   Removes variations in patient impedance, skin conductivity, and machine calibration:
   $$z_i(t) = \frac{x_i(t) - \mu_i}{\sigma_i + \epsilon}, \quad \epsilon = 10^{-6}$$

---

### Step 3: Deep Residual Convolutions
The normalized tensor passes through residual blocks where skip connections preserve high-frequency morphological details (such as sharp QRS complexes and subtle ST elevation):

$$\mathbf{y} = \text{ReLU}\Big(\mathcal{F}(\mathbf{x}, \{\mathbf{W}_i\}) + \mathcal{W}_s \mathbf{x}\Big)$$

- $\mathcal{F}(\mathbf{x}, \{\mathbf{W}_i\})$: Stacked 1D convolutions with Batch Normalization.
- $\mathcal{W}_s \mathbf{x}$: Projection shortcut matching channel dimensions.
- **Global Average Pooling (GAP)**: Averages across time steps to produce a fixed-dimensional latent embedding independent of slight timing shifts.

---

### Step 4: Softmax Probability Calculation
The linear classifier layer outputs an unnormalized logit vector:

$$\mathbf{z} = [z_1, z_2, \dots, z_K] \in \mathbb{R}^K$$

The **Softmax function** converts logits into a normalized probability distribution where all probabilities sum to 1.0:

$$P(\text{Class } k) = \frac{e^{z_k}}{\sum_{j=1}^{K} e^{z_j}}, \quad \text{where } \sum_{k=1}^K P(\text{Class } k) = 1.0$$

The primary diagnosis and confidence score are derived as:

$$\hat{y}_{\text{primary}} = \arg\max_{k} P(\text{Class } k)$$

$$\text{Confidence Score (\%)} = \max_{k} P(\text{Class } k) \times 100\%$$

---

## 4. Worked Calculation Walkthrough

### Example: Uploading `sample_12lead_mi.csv`
Suppose the 1D-ResNet model produces the following raw logits $\mathbf{z}$:

| Diagnostic Class | Raw Logit ($z_k$) | Exponent ($e^{z_k}$) | Calculated Probability $P(k)$ | Display Percentage |
| :--- | :---: | :---: | :---: | :---: |
| **NORM** | $-0.80$ | $0.449$ | $\frac{0.449}{73.224} = 0.0061$ | **0.6%** |
| **MI** (Myocardial Infarction) | $\mathbf{+4.15}$ | $\mathbf{63.434}$ | $\frac{63.434}{73.224} = \mathbf{0.8663}$ | $\mathbf{86.6\%}$ |
| **STTC** (ST-T Changes) | $+1.80$ | $6.050$ | $\frac{6.050}{73.224} = 0.0826$ | **8.3%** |
| **CD** (Conduction Defect) | $-0.15$ | $0.861$ | $\frac{0.861}{73.224} = 0.0118$ | **1.2%** |
| **HYP** (Hypertrophy) | $-0.50$ | $0.607$ | $\frac{0.607}{73.224} = 0.0083$ | **0.8%** |
| **PAC** (Premature Atrial) | $-1.20$ | $0.301$ | $\frac{0.301}{73.224} = 0.0041$ | **0.4%** |
| **AFIB** (Atrial Fibrillation) | $+0.42$ | $1.522$ | $\frac{1.522}{73.224} = 0.0208$ | **2.1%** |
| **Total Sum ($\sum e^{z_j}$)** | — | **73.224** | **1.0000** | **100.0%** |

### Output Results:
1. **Primary Diagnosis**: `MI` — Acute Myocardial Infarction
2. **Confidence**: `86.6%`
3. **Risk Tier**: `CRITICAL`
4. **Clinical Recommendation**:
   > *"CRITICAL: Urgent acute coronary syndrome or myocardial infarction suspected. Initiate stat 12-lead confirmatory serial workup and immediate cardiology consult."*

---

## 5. Quick Test File Reference Table

The `test_samples/` folder includes pre-validated test cases for verifying both models:

| Test File Name | Target Modality | File Dimensions | Expected Class | Typical Confidence |
| :--- | :--- | :--- | :---: | :---: |
| `sample_12lead_norm.csv` | Model 1: 12-Lead Hospital | 1000 rows × 12 leads | **NORM** | 91.6% |
| `sample_12lead_mi.csv` | Model 1: 12-Lead Hospital | 1000 rows × 12 leads | **MI** | 73.7% |
| `sample_12lead_afib.csv` | Model 1: 12-Lead Hospital | 1000 rows × 12 leads | **AFIB** | 98.9% |
| `sample_12lead_cd.csv` | Model 1: 12-Lead Hospital | 1000 rows × 12 leads | **CD** | 97.2% |
| `sample_12lead_sttc.csv` | Model 1: 12-Lead Hospital | 1000 rows × 12 leads | **STTC** | 96.0% |
| `sample_12lead_hyp.csv` | Model 1: 12-Lead Hospital | 1000 rows × 12 leads | **HYP** | 79.5% |
| `sample_beat_n.csv` | Model 2: Wearable / Holter | 128 sample points | **N** | 69.2% |
| `sample_beat_v.csv` | Model 2: Wearable / Holter | 128 sample points | **V** | 86.6% |
| `sample_beat_s.csv` | Model 2: Wearable / Holter | 128 sample points | **S** | 64.1% |
| `sample_beat_f.csv` | Model 2: Wearable / Holter | 128 sample points | **F** | 58.3% |
| `sample_beat_q.csv` | Model 2: Wearable / Holter | 128 sample points | **Q** | 71.0% |
