'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, Database, TrendingUp, AlertTriangle, GitMerge, FileSpreadsheet, Activity } from 'lucide-react';

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } };
const staggerContainer = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };

const FEATURE_IMPORTANCE = [
  { feature: "Major Vessels (CA)", importance: 95, color: "bg-red-500", type: "Strong Positive" },
  { feature: "Thalassemia (Thal)", importance: 92, color: "bg-red-500", type: "Strong Positive" },
  { feature: "Chest Pain Type", importance: 88, color: "bg-orange-500", type: "Moderate Positive" },
  { feature: "Maximum Heart Rate", importance: 85, color: "bg-blue-500", type: "Strong Negative" },
  { feature: "Exercise-Induced Angina", importance: 78, color: "bg-orange-500", type: "Moderate Positive" },
  { feature: "Oldpeak", importance: 75, color: "bg-orange-500", type: "Moderate Positive" },
  { feature: "Age", importance: 45, color: "bg-emerald-500", type: "Weak Positive" },
  { feature: "Resting BP", importance: 35, color: "bg-emerald-500", type: "Weak Positive" },
  { feature: "Cholesterol", importance: 20, color: "bg-gray-400", type: "Very Weak" },
];

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen pt-24 pb-20 overflow-x-hidden">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[150px] -z-10 translate-x-1/4 -translate-y-1/4" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] -z-10" />

      <div className="container mx-auto px-4 md:px-6">
        {/* Hero */}
        <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="text-center max-w-4xl mx-auto mb-16">
          <motion.div variants={fadeUp}><Badge className="mb-4 bg-emerald-500/10 text-emerald-600 border-emerald-500/20 rounded-full">Data Science & EDA</Badge></motion.div>
          <motion.h1 variants={fadeUp} className="text-4xl md:text-6xl font-bold mb-6">
            Dataset <span className="text-gradient">Analytics</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Take a look under the hood at the statistical foundations of CardioAI. Explore class distributions, feature correlations, and the SMOTE balancing techniques that power our predictions.
          </motion.p>
        </motion.div>

        <Tabs defaultValue="eda" className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 max-w-5xl mx-auto mb-12 h-auto py-2">
            <TabsTrigger value="eda" className="py-2">EDA & Imbalance</TabsTrigger>
            <TabsTrigger value="correlation" className="py-2">Feature Correlation</TabsTrigger>
            <TabsTrigger value="imputation" className="py-2">Preprocessing</TabsTrigger>
            <TabsTrigger value="models" className="py-2">AI Models</TabsTrigger>
            <TabsTrigger value="ensemble" className="py-2">Ensemble & Training</TabsTrigger>
          </TabsList>

          {/* Tab 1: EDA & Class Imbalance */}
          <TabsContent value="eda" className="space-y-12">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold mb-6">Class Distribution Analysis</h2>
                <p className="text-muted-foreground text-lg mb-6 leading-relaxed">
                  In machine learning, imbalanced datasets cause models to favor the majority class. For the Cleveland dataset, we analyzed the target variable and found a nearly balanced distribution, though we still employ SMOTE for experimental robustness.
                </p>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm font-semibold mb-1">
                    <span>Healthy Patients (54.46%)</span>
                    <span>165</span>
                  </div>
                  <div className="w-full bg-secondary/20 rounded-full h-4 overflow-hidden flex">
                    <div className="bg-emerald-500 h-full" style={{ width: '54.46%' }} />
                  </div>
                  
                  <div className="flex justify-between text-sm font-semibold mb-1 mt-6">
                    <span>Heart Disease Patients (45.54%)</span>
                    <span>138</span>
                  </div>
                  <div className="w-full bg-secondary/20 rounded-full h-4 overflow-hidden flex">
                    <div className="bg-red-500 h-full" style={{ width: '45.54%' }} />
                  </div>
                </div>
              </div>

              <div className="glass-card p-8 rounded-3xl border border-border/50 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5 -z-10" />
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <GitMerge className="h-6 w-6 text-primary" /> SMOTE Balancing
                </h3>
                <p className="text-muted-foreground mb-6">
                  Synthetic Minority Over-sampling Technique (SMOTE) generates synthetic samples for the minority class rather than simply duplicating them.
                </p>
                <div className="p-4 bg-background/50 rounded-xl border border-border">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Original Distribution</span>
                    <Badge variant="outline">Imbalanced</Badge>
                  </div>
                  <div className="flex gap-2 mb-6">
                    <div className="h-2 flex-grow bg-emerald-500 rounded-full" />
                    <div className="h-2 w-3/4 bg-red-500 rounded-full opacity-50" />
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">After SMOTE</span>
                    <Badge className="bg-primary/10 text-primary border-primary/20">Balanced</Badge>
                  </div>
                  <div className="flex gap-2">
                    <div className="h-2 flex-grow bg-emerald-500 rounded-full" />
                    <div className="h-2 flex-grow bg-red-500 rounded-full" />
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Tab 2: Feature Correlation */}
          <TabsContent value="correlation" className="space-y-12">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-3xl font-bold mb-4">Feature Importance Ranking</h2>
              <p className="text-muted-foreground">Not all clinical parameters carry the same weight. Based on Pearson Correlation analysis, we ranked the features by how strongly they predict heart disease.</p>
            </div>
            
            <div className="max-w-4xl mx-auto glass-card rounded-3xl border border-border/50 p-8 shadow-lg">
              <div className="space-y-6">
                {FEATURE_IMPORTANCE.map((feature, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="w-1/3 md:w-1/4 text-sm font-semibold truncate">{feature.feature}</div>
                    <div className="flex-grow flex items-center gap-4">
                      <div className="flex-grow bg-secondary/20 rounded-full h-3 overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }} 
                          whileInView={{ width: `${feature.importance}%` }} 
                          viewport={{ once: true }}
                          transition={{ duration: 1, delay: i * 0.1 }}
                          className={`h-full ${feature.color}`} 
                        />
                      </div>
                      <Badge variant="outline" className="w-32 justify-center hidden sm:flex shrink-0 text-[10px] uppercase tracking-wider">
                        {feature.type}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-8 p-4 bg-muted/50 rounded-xl border border-border flex items-start gap-4">
                <TrendingUp className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <p className="text-sm text-muted-foreground">
                  <strong>Insight:</strong> Major Vessels (CA) and Thalassemia (Thal) show the strongest positive association with heart disease. Interestingly, Maximum Heart Rate has a strong <em>negative</em> correlation—meaning lower exercise heart rates correspond to higher risk!
                </p>
              </div>
            </div>
          </TabsContent>

          {/* Tab 3: Data Preprocessing & Imputation */}
          <TabsContent value="imputation" className="space-y-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-3xl font-bold mb-4">Handling Missing Data</h2>
              <p className="text-muted-foreground">Real-world medical datasets are rarely perfect. We apply rigorous statistical imputation techniques to handle missing values without dropping critical patient records.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <Card className="glass-card border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <AlertTriangle className="h-5 w-5 text-amber-500" /> Missing Values Detected
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">In the Cleveland dataset, missing values were strictly isolated to two categorical features.</p>
                  <ul className="space-y-2 text-sm font-medium">
                    <li className="flex justify-between items-center p-2 bg-background rounded-lg border border-border">
                      <span>Major Vessels (CA)</span>
                      <Badge variant="destructive">1.32% Missing</Badge>
                    </li>
                    <li className="flex justify-between items-center p-2 bg-background rounded-lg border border-border">
                      <span>Thalassemia (Thal)</span>
                      <Badge variant="destructive">0.66% Missing</Badge>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="glass-card border-border/50 md:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Database className="h-5 w-5 text-primary" /> Imputation Strategy
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">We avoided row deletion (which loses valuable data) and column deletion (which removes clinically significant features). Instead, we utilized statistical imputation.</p>
                  
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl">
                      <h4 className="font-bold text-sm mb-1 text-primary">Mode Imputation (Baseline)</h4>
                      <p className="text-xs text-muted-foreground">Replaces the missing categorical value with the most frequently occurring value in the dataset. Fast and simple.</p>
                    </div>
                    <div className="p-4 bg-secondary/5 border border-secondary/20 rounded-xl">
                      <h4 className="font-bold text-sm mb-1 text-secondary">KNN Imputation (Advanced)</h4>
                      <p className="text-xs text-muted-foreground">Uses K-Nearest Neighbors to find the 5 most clinically similar patients and estimates the missing value based on their data.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Tab 4: AI Models */}
          <TabsContent value="models" className="space-y-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-3xl font-bold mb-4">AI Model Architecture</h2>
              <p className="text-muted-foreground">We evaluate multiple machine learning and deep learning algorithms, combining their strengths to achieve robust predictive performance.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="glass-card border-blue-500/20 bg-blue-500/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-blue-500" /> Random Forest (RF)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">An ensemble of decision trees that is highly resistant to overfitting and provides excellent baseline accuracy.</p>
                  <div className="bg-background/50 p-3 rounded-lg border border-border text-xs space-y-1">
                    <div className="font-semibold text-blue-500 mb-2">Key Hyperparameters</div>
                    <div className="flex justify-between"><span>n_estimators:</span> <span className="font-mono">100</span></div>
                    <div className="flex justify-between"><span>max_depth:</span> <span className="font-mono">10</span></div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-purple-500/20 bg-purple-500/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-purple-500" /> XGBoost
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">State-of-the-art gradient boosting framework known for exceptional performance on structured clinical tabular data.</p>
                  <div className="bg-background/50 p-3 rounded-lg border border-border text-xs space-y-1">
                    <div className="font-semibold text-purple-500 mb-2">Key Hyperparameters</div>
                    <div className="flex justify-between"><span>n_estimators:</span> <span className="font-mono">200</span></div>
                    <div className="flex justify-between"><span>learning_rate:</span> <span className="font-mono">0.05</span></div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-emerald-500/20 bg-emerald-500/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <GitMerge className="h-5 w-5 text-emerald-500" /> Support Vector Machine
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">Finds the optimal hyperplane to separate healthy vs. diseased patients in high-dimensional feature spaces using the RBF kernel.</p>
                  <div className="bg-background/50 p-3 rounded-lg border border-border text-xs space-y-1">
                    <div className="font-semibold text-emerald-500 mb-2">Key Hyperparameters</div>
                    <div className="flex justify-between"><span>kernel:</span> <span className="font-mono">rbf</span></div>
                    <div className="flex justify-between"><span>C:</span> <span className="font-mono">1.0</span></div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-amber-500/20 bg-amber-500/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5 text-amber-500" /> Deep Neural Network
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">A multi-layer perceptron (MLP) designed to learn complex, non-linear relationships between clinical variables.</p>
                  <div className="bg-background/50 p-3 rounded-lg border border-border text-xs space-y-1">
                    <div className="font-semibold text-amber-500 mb-2">Architecture</div>
                    <div className="flex justify-between"><span>Hidden Layers:</span> <span className="font-mono">64 → 32 → 16</span></div>
                    <div className="flex justify-between"><span>Activation:</span> <span className="font-mono">ReLU (Hidden) / Sigmoid (Out)</span></div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Tab 5: Ensemble & Training */}
          <TabsContent value="ensemble" className="space-y-12">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-3xl font-bold mb-4">Ensemble Learning & Validation</h2>
              <p className="text-muted-foreground">Individual models have weaknesses. CardioAI uses Stacking and Soft Voting to combine predictions, evaluated via rigorous K-Fold Cross Validation.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <h3 className="text-2xl font-bold border-b border-border pb-2">Ensemble Strategy</h3>
                <p className="text-muted-foreground text-sm">
                  We implement a <strong>Meta-Learner Stacking</strong> architecture. The predictions (probabilities) from RF, XGBoost, SVM, and DNN are passed into a Level-2 Logistic Regression meta-learner, which outputs the final prediction and a <strong>Confidence Score</strong>.
                </p>
                <div className="glass-card p-6 rounded-2xl border border-border/50 text-center space-y-4">
                  <div className="grid grid-cols-4 gap-2">
                    <Badge variant="outline" className="justify-center">RF</Badge>
                    <Badge variant="outline" className="justify-center">XGB</Badge>
                    <Badge variant="outline" className="justify-center">SVM</Badge>
                    <Badge variant="outline" className="justify-center">DNN</Badge>
                  </div>
                  <div className="flex justify-center"><GitMerge className="h-5 w-5 text-primary rotate-90" /></div>
                  <Badge className="bg-primary/20 text-primary border-primary/30 py-1.5 px-4 text-sm w-full justify-center">Meta-Learner (Logistic Regression)</Badge>
                  <div className="flex justify-center"><Activity className="h-5 w-5 text-primary" /></div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-md py-2 text-xs font-bold">Prediction (e.g. 88%)</div>
                    <div className="bg-blue-500/10 text-blue-500 border border-blue-500/20 rounded-md py-2 text-xs font-bold">Confidence (e.g. High)</div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-2xl font-bold border-b border-border pb-2">Offline Training Pipeline</h3>
                <p className="text-muted-foreground text-sm">
                  To ensure our models generalize to unseen patient data and avoid overfitting, we utilize strict statistical validation pipelines during model training.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3 p-3 bg-background/50 rounded-lg border border-border">
                    <FileSpreadsheet className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-sm block">Train/Test Split (80/20)</span>
                      <span className="text-xs text-muted-foreground">Ensures 20% of data is completely hidden from the model during training for fair evaluation.</span>
                    </div>
                  </li>
                  <li className="flex items-start gap-3 p-3 bg-background/50 rounded-lg border border-border">
                    <GitMerge className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-sm block">Stratified 5-Fold Cross Validation</span>
                      <span className="text-xs text-muted-foreground">The training set is split 5 ways. The model trains on 4, tests on 1, and averages the results to ensure stability.</span>
                    </div>
                  </li>
                  <li className="flex items-start gap-3 p-3 bg-background/50 rounded-lg border border-border">
                    <Activity className="h-5 w-5 text-purple-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-sm block">Hyperparameter Tuning</span>
                      <span className="text-xs text-muted-foreground">Grid Search and Random Search are used to find the mathematically optimal configuration for each algorithm.</span>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </TabsContent>

        </Tabs>
      </div>
    </div>
  );
}
