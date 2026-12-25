import torch
import torch.nn as nn
import torch.nn.functional as F

# =====================================================================
# MODEL 1: 12-LEAD CLINICAL & RHYTHM RESNET (PTB-XL + Chapman + PTB)
# =====================================================================

class SqueezeExcitation1D(nn.Module):
    """Squeeze-and-Excitation attention along the lead dimension."""
    def __init__(self, channels: int, reduction: int = 4):
        super().__init__()
        reduced = max(channels // reduction, 4)
        self.fc = nn.Sequential(
            nn.AdaptiveAvgPool1d(1),
            nn.Flatten(),
            nn.Linear(channels, reduced),
            nn.ReLU(inplace=True),
            nn.Linear(reduced, channels),
            nn.Sigmoid()
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        b, c, _ = x.shape
        w = self.fc(x).view(b, c, 1)
        return x * w

class ResidualBlock1D(nn.Module):
    """1D Residual Block with dilated convolutions and SE attention."""
    def __init__(self, in_channels: int, out_channels: int, stride: int = 1, kernel_size: int = 7):
        super().__init__()
        padding = (kernel_size - 1) // 2

        self.conv1 = nn.Conv1d(in_channels, out_channels, kernel_size, stride=stride, padding=padding, bias=False)
        self.bn1 = nn.BatchNorm1d(out_channels)
        self.relu = nn.ReLU(inplace=True)

        self.conv2 = nn.Conv1d(out_channels, out_channels, kernel_size, stride=1, padding=padding, bias=False)
        self.bn2 = nn.BatchNorm1d(out_channels)
        self.se = SqueezeExcitation1D(out_channels)

        if stride != 1 or in_channels != out_channels:
            self.shortcut = nn.Sequential(
                nn.Conv1d(in_channels, out_channels, kernel_size=1, stride=stride, bias=False),
                nn.BatchNorm1d(out_channels)
            )
        else:
            self.shortcut = nn.Identity()

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        res = self.shortcut(x)
        out = self.relu(self.bn1(self.conv1(x)))
        out = self.bn2(self.conv2(out))
        out = self.se(out)
        out = self.relu(out + res)
        return out

class ECGResNet1D(nn.Module):
    """
    1D Residual Network for 12-Lead Multi-Dataset Clinical & Rhythm Recognition.
    Inputs: (B, 12, 1000) representing 12 leads at 100Hz (10 seconds).
    Outputs 7 classes spanning structural disease and cardiac rhythms:
    NORM, MI, STTC, CD, HYP, AFIB, ARRH
    """
    CLASSES_12LEAD = ["NORM", "MI", "STTC", "CD", "HYP", "AFIB", "ARRH"]
    CLASS_DESCRIPTIONS_12LEAD = {
        "NORM": "Normal Sinus Rhythm (Regular P-QRS-T morphology without pathology)",
        "MI": "Myocardial Infarction (Acute or previous ischemic injury / necrosis)",
        "STTC": "ST/T Wave Changes (Myocardial ischemia, repolarization delay, or strain)",
        "CD": "Conduction Disturbance (Left/Right Bundle Branch Block or Fascicular Block)",
        "HYP": "Ventricular Hypertrophy (Left or Right ventricular chamber enlargement)",
        "AFIB": "Atrial Fibrillation / Flutter (Chaotic atrial activity with irregular rhythm)",
        "ARRH": "Sinus Arrhythmia / Bradycardia / Tachycardia / Ectopic Beats"
    }

    def __init__(self, in_channels: int = 12, num_classes: int = 7):
        super().__init__()
        self.stem = nn.Sequential(
            nn.Conv1d(in_channels, 32, kernel_size=15, stride=2, padding=7, bias=False),
            nn.BatchNorm1d(32),
            nn.ReLU(inplace=True),
            nn.MaxPool1d(kernel_size=3, stride=2, padding=1)
        )

        self.layer1 = nn.Sequential(
            ResidualBlock1D(32, 64, stride=1, kernel_size=7),
            ResidualBlock1D(64, 64, stride=1, kernel_size=7)
        )
        self.layer2 = nn.Sequential(
            ResidualBlock1D(64, 128, stride=2, kernel_size=7),
            ResidualBlock1D(128, 128, stride=1, kernel_size=7)
        )
        self.layer3 = nn.Sequential(
            ResidualBlock1D(128, 256, stride=2, kernel_size=5),
            ResidualBlock1D(256, 256, stride=1, kernel_size=5)
        )
        self.layer4 = nn.Sequential(
            ResidualBlock1D(256, 256, stride=2, kernel_size=3),
            ResidualBlock1D(256, 256, stride=1, kernel_size=3)
        )

        self.global_pool = nn.AdaptiveAvgPool1d(1)
        self.dropout = nn.Dropout(0.3)
        self.classifier = nn.Linear(256, num_classes)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        out = self.stem(x)
        out = self.layer1(out)
        out = self.layer2(out)
        out = self.layer3(out)
        out = self.layer4(out)
        out = self.global_pool(out).flatten(1)
        out = self.dropout(out)
        return self.classifier(out)


# =====================================================================
# MODEL 2: WEARABLE & HOLTER BEAT CLASSIFIER (MIT-BIH Arrhythmia)
# =====================================================================

class ECGBeatCNN1D(nn.Module):
    """
    Lightweight 1D-CNN for Wearable / Smartwatch / Holter Ambulatory Beat Classification.
    Inputs: (B, 1, 128) representing a single heartbeat centered at R-peak.
    Outputs: 5 AAMI standard classes (N, S, V, F, Q).
    """
    CLASSES_BEAT = ["N", "S", "V", "F", "Q"]
    CLASS_DESCRIPTIONS_BEAT = {
        "N": "Normal Beat (Normal Sinus or Bundle Branch Block beat)",
        "S": "Supraventricular Ectopic (Premature Atrial Contraction - PAC)",
        "V": "Ventricular Ectopic (Premature Ventricular Contraction - PVC)",
        "F": "Fusion Beat (Ventricular + Normal Fusion)",
        "Q": "Unknown / Paced / Unclassifiable Beat"
    }

    def __init__(self, in_channels: int = 1, num_classes: int = 5):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv1d(in_channels, 32, kernel_size=5, padding=2),
            nn.BatchNorm1d(32),
            nn.ReLU(inplace=True),
            nn.MaxPool1d(2), # 64

            nn.Conv1d(32, 64, kernel_size=5, padding=2),
            nn.BatchNorm1d(64),
            nn.ReLU(inplace=True),
            nn.MaxPool1d(2), # 32

            nn.Conv1d(64, 128, kernel_size=3, padding=1),
            nn.BatchNorm1d(128),
            nn.ReLU(inplace=True),
            nn.MaxPool1d(2), # 16

            nn.Conv1d(128, 128, kernel_size=3, padding=1),
            nn.BatchNorm1d(128),
            nn.ReLU(inplace=True),
            nn.AdaptiveAvgPool1d(1)
        )
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Dropout(0.3),
            nn.Linear(128, 64),
            nn.ReLU(inplace=True),
            nn.Linear(64, num_classes)
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        out = self.features(x)
        return self.classifier(out)
