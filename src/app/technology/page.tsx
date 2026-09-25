'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain, Database, Cpu, Activity, CheckCircle2, Server, Layers, Shield, ArrowRight, Share2, ChevronRight, Lock } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/lib/constants';

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } };
const staggerContainer = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };

const TECH_STACK = [
  { category: "Frontend (Presentation Tier)", icon: <Activity className="h-5 w-5 text-blue-500" />, items: [
    { name: "React.js / Next.js", desc: "User interface and application framework" },
    { name: "Tailwind CSS", desc: "Utility-first styling system" },
    { name: "shadcn/ui", desc: "Accessible UI components" },
    { name: "Recharts", desc: "Analytics and dashboard charting" },
  ]},
  { category: "Backend (Business Logic Tier)", icon: <Server className="h-5 w-5 text-purple-500" />, items: [
    { name: "FastAPI", desc: "High-performance Python REST API" },
    { name: "JWT Authentication", desc: "Secure stateless sessions" },
    { name: "Recommendation Engine", desc: "Personalized health guidance generation" },
    { name: "ReportLab", desc: "Automated PDF report generation" },
  ]},
  { category: "AI & Machine Learning Layer", icon: <Brain className="h-5 w-5 text-emerald-500" />, items: [
    { name: "Scikit-learn", desc: "Core machine learning algorithms" },
    { name: "TensorFlow", desc: "Deep learning capabilities" },
    { name: "XGBoost", desc: "High-performance gradient boosting" },
    { name: "SHAP", desc: "Explainable AI (XAI) for predictions" },
  ]},
  { category: "Database (Data Tier)", icon: <Database className="h-5 w-5 text-amber-500" />, items: [
    { name: "PostgreSQL", desc: "Primary relational database" },
    { name: "SQLAlchemy", desc: "Object-Relational Mapping (ORM)" },
    { name: "Pickle / ONNX", desc: "Serialized AI model storage" },
    { name: "Docker", desc: "Containerized deployment" },
  ]},
];

const AI_PIPELINE = [
  { step: 1, name: "Clinical Data Collection", desc: "Patient enters clinical parameters" },
  { step: 2, name: "Input Validation", desc: "Missing fields, ranges, and types verified" },
  { step: 3, name: "Data Preprocessing", desc: "Handling missing values, scaling, encoding" },
  { step: 4, name: "Feature Engineering", desc: "Generating derived features (e.g., BMI)" },
  { step: 5, name: "Feature Selection", desc: "Isolating important features" },
  { step: 6, name: "Ensemble Prediction", desc: "ML models predict heart disease risk" },
  { step: 7, name: "Explainable AI (SHAP)", desc: "Explaining how the prediction was made" },
  { step: 8, name: "Recommendation Engine", desc: "Generating personalized advice" },
  { step: 9, name: "PDF Report Generation", desc: "Compiling final output for user" },
];

export default function TechnologyPage() {
  return (
    <div className="min-h-screen pt-24 pb-20 overflow-x-hidden">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[150px] -z-10 translate-x-1/2 -translate-y-1/4" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-[100px] -z-10" />

      <div className="container mx-auto px-4 md:px-6">
        {/* Hero */}
        <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="text-center max-w-4xl mx-auto mb-20">
          <motion.div variants={fadeUp}><Badge className="mb-4 bg-purple-500/10 text-purple-600 border-purple-500/20 rounded-full">System Architecture</Badge></motion.div>
          <motion.h1 variants={fadeUp} className="text-5xl md:text-6xl font-bold mb-6">
            The Technology Behind <span className="text-gradient">CardioAI</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-xl text-muted-foreground max-w-2xl mx-auto">
            A highly scalable, secure, and modular Three-Tier Architecture integrated with a transparent AI Prediction Pipeline.
          </motion.p>
        </motion.div>

        {/* Three-Tier Architecture Diagram */}
        <section className="mb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Three-Tier Client-Server Architecture</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">CardioAI separates concerns into presentation, business logic, and data tiers to ensure scalability, security, and maintainability.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* Tier 1 */}
            <Card className="glass-card border-blue-500/20 bg-blue-500/5 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-blue-500" />
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-blue-500/20 rounded-lg"><Activity className="h-6 w-6 text-blue-500" /></div>
                  <CardTitle>Presentation Tier</CardTitle>
                </div>
                <p className="text-sm text-muted-foreground">Client-side rendering and user interfaces</p>
              </CardHeader>
              <CardContent className="space-y-2">
                <Badge variant="outline" className="w-full justify-start py-1.5"><CheckCircle2 className="h-3.5 w-3.5 mr-2 text-blue-500" /> React.js / Next.js</Badge>
                <Badge variant="outline" className="w-full justify-start py-1.5"><CheckCircle2 className="h-3.5 w-3.5 mr-2 text-blue-500" /> HTML5 & CSS3</Badge>
                <Badge variant="outline" className="w-full justify-start py-1.5"><CheckCircle2 className="h-3.5 w-3.5 mr-2 text-blue-500" /> Tailwind CSS</Badge>
                <Badge variant="outline" className="w-full justify-start py-1.5"><CheckCircle2 className="h-3.5 w-3.5 mr-2 text-blue-500" /> Data Visualization</Badge>
                <div className="pt-4 mt-4 border-t border-border">
                  <div className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">Responsibilities</div>
                  <div className="text-sm space-y-1 text-muted-foreground">
                    <p>• User Registration & Login</p>
                    <p>• Patient Data Entry</p>
                    <p>• Dashboard & SHAP Display</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tier 2 */}
            <Card className="glass-card border-purple-500/20 bg-purple-500/5 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-purple-500" />
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-purple-500/20 rounded-lg"><Server className="h-6 w-6 text-purple-500" /></div>
                  <CardTitle>Business Logic Tier</CardTitle>
                </div>
                <p className="text-sm text-muted-foreground">Server-side processing and APIs</p>
              </CardHeader>
              <CardContent className="space-y-2">
                <Badge variant="outline" className="w-full justify-start py-1.5"><CheckCircle2 className="h-3.5 w-3.5 mr-2 text-purple-500" /> FastAPI (RESTful API)</Badge>
                <Badge variant="outline" className="w-full justify-start py-1.5"><CheckCircle2 className="h-3.5 w-3.5 mr-2 text-purple-500" /> JWT Authentication</Badge>
                <Badge variant="outline" className="w-full justify-start py-1.5"><CheckCircle2 className="h-3.5 w-3.5 mr-2 text-purple-500" /> AI Prediction Service</Badge>
                <Badge variant="outline" className="w-full justify-start py-1.5"><CheckCircle2 className="h-3.5 w-3.5 mr-2 text-purple-500" /> Report Generation</Badge>
                <div className="pt-4 mt-4 border-t border-border">
                  <div className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">Responsibilities</div>
                  <div className="text-sm space-y-1 text-muted-foreground">
                    <p>• Request Validation</p>
                    <p>• AI Execution & Explainability</p>
                    <p>• Personalized Recommendations</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tier 3 */}
            <Card className="glass-card border-amber-500/20 bg-amber-500/5 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-amber-500" />
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-amber-500/20 rounded-lg"><Database className="h-6 w-6 text-amber-500" /></div>
                  <CardTitle>Data Tier</CardTitle>
                </div>
                <p className="text-sm text-muted-foreground">Persistent storage and models</p>
              </CardHeader>
              <CardContent className="space-y-2">
                <Badge variant="outline" className="w-full justify-start py-1.5"><CheckCircle2 className="h-3.5 w-3.5 mr-2 text-amber-500" /> PostgreSQL</Badge>
                <Badge variant="outline" className="w-full justify-start py-1.5"><CheckCircle2 className="h-3.5 w-3.5 mr-2 text-amber-500" /> SQLAlchemy ORM</Badge>
                <Badge variant="outline" className="w-full justify-start py-1.5"><CheckCircle2 className="h-3.5 w-3.5 mr-2 text-amber-500" /> AI Models (.pkl/.onnx)</Badge>
                <Badge variant="outline" className="w-full justify-start py-1.5"><CheckCircle2 className="h-3.5 w-3.5 mr-2 text-amber-500" /> Secure File Storage</Badge>
                <div className="pt-4 mt-4 border-t border-border">
                  <div className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">Responsibilities</div>
                  <div className="text-sm space-y-1 text-muted-foreground">
                    <p>• User & Patient Records</p>
                    <p>• Prediction History</p>
                    <p>• Model Serialization</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* AI Pipeline Flow */}
        <section className="mb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">9-Step AI Prediction Workflow</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">How raw patient data is transformed into explainable predictions and personalized healthcare recommendations.</p>
          </div>
          
          <div className="max-w-4xl mx-auto relative px-4">
            <div className="absolute left-[36px] md:left-1/2 top-0 bottom-0 w-0.5 bg-border -translate-x-1/2 z-0" />
            
            {AI_PIPELINE.map((step, i) => (
              <div key={i} className={`flex items-center gap-6 mb-8 relative z-10 ${i % 2 === 0 ? 'md:flex-row-reverse' : 'md:flex-row'}`}>
                <div className={`hidden md:block w-1/2 ${i % 2 === 0 ? 'text-left pl-12' : 'text-right pr-12'}`}>
                  <div className="text-lg font-bold">{step.name}</div>
                  <div className="text-muted-foreground">{step.desc}</div>
                </div>
                
                <div className="h-14 w-14 rounded-full bg-background border-4 border-primary flex items-center justify-center font-bold text-lg shadow-lg shrink-0 mx-0 md:mx-auto">
                  {step.step}
                </div>
                
                <div className={`md:hidden flex-1 text-left`}>
                  <div className="text-lg font-bold">{step.name}</div>
                  <div className="text-muted-foreground text-sm">{step.desc}</div>
                </div>
                
                <div className={`hidden md:block w-1/2 ${i % 2 !== 0 ? 'text-left pl-12' : 'text-right pr-12'}`}></div>
              </div>
            ))}
          </div>
        </section>

        {/* Layered Architecture */}
        <section className="mb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Layered Software Architecture</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">The system is divided into independent software layers, ensuring concerns are strictly separated.</p>
          </div>
          
          <div className="max-w-3xl mx-auto space-y-4 px-4">
            <div className="p-4 bg-card border border-border rounded-xl flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-500/20 rounded-lg"><Layers className="h-6 w-6 text-blue-500" /></div>
                <div>
                  <h3 className="font-bold text-sm md:text-base">Presentation Layer</h3>
                  <p className="text-xs md:text-sm text-muted-foreground">User Interface (Next.js)</p>
                </div>
              </div>
              <Badge variant="outline" className="hidden sm:inline-flex">Client</Badge>
            </div>
            
            <div className="flex justify-center"><ArrowRight className="h-6 w-6 text-muted-foreground rotate-90" /></div>
            
            <div className="p-4 bg-card border border-border rounded-xl flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-indigo-500/20 rounded-lg"><Share2 className="h-6 w-6 text-indigo-500" /></div>
                <div>
                  <h3 className="font-bold text-sm md:text-base">API Layer</h3>
                  <p className="text-xs md:text-sm text-muted-foreground">REST API Communication (FastAPI)</p>
                </div>
              </div>
              <Badge variant="outline" className="hidden sm:inline-flex">Server</Badge>
            </div>
            
            <div className="flex justify-center"><ArrowRight className="h-6 w-6 text-muted-foreground rotate-90" /></div>
            
            <div className="p-4 bg-card border border-border rounded-xl flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-500/20 rounded-lg"><Server className="h-6 w-6 text-purple-500" /></div>
                <div>
                  <h3 className="font-bold text-sm md:text-base">Service Layer</h3>
                  <p className="text-xs md:text-sm text-muted-foreground">Business Logic & Rules</p>
                </div>
              </div>
              <Badge variant="outline" className="hidden sm:inline-flex">Server</Badge>
            </div>
            
            <div className="flex justify-center"><ArrowRight className="h-6 w-6 text-muted-foreground rotate-90" /></div>
            
            <div className="p-4 bg-card border border-border rounded-xl flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-500/20 rounded-lg"><Brain className="h-6 w-6 text-emerald-500" /></div>
                <div>
                  <h3 className="font-bold text-sm md:text-base">AI Layer</h3>
                  <p className="text-xs md:text-sm text-muted-foreground">Prediction & Explainability</p>
                </div>
              </div>
              <Badge variant="outline" className="hidden sm:inline-flex">Server</Badge>
            </div>
            
            <div className="flex justify-center"><ArrowRight className="h-6 w-6 text-muted-foreground rotate-90" /></div>
            
            <div className="p-4 bg-card border border-border rounded-xl flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-amber-500/20 rounded-lg"><Database className="h-6 w-6 text-amber-500" /></div>
                <div>
                  <h3 className="font-bold text-sm md:text-base">Data Access & Storage Layer</h3>
                  <p className="text-xs md:text-sm text-muted-foreground">Database Operations (PostgreSQL)</p>
                </div>
              </div>
              <Badge variant="outline" className="hidden sm:inline-flex">Database</Badge>
            </div>
          </div>
        </section>

        {/* Database ER Schema Architecture */}
        <section className="mb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Database Architecture & ER Schema</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">CardioAI uses a robust PostgreSQL relational database normalized to 3NF, ensuring data integrity across patients, AI predictions, and generated reports.</p>
          </div>
          
          <div className="max-w-5xl mx-auto p-8 glass-card rounded-3xl border border-border/50 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-purple-500/5 -z-10" />
            
            <div className="grid md:grid-cols-3 gap-6">
              {/* User & Patient Management */}
              <div className="space-y-4">
                <div className="bg-background/80 backdrop-blur-sm p-4 rounded-xl border border-border shadow-sm">
                  <div className="font-bold text-sm text-blue-500 mb-2 flex items-center gap-2"><Lock className="h-4 w-4" /> USER_MANAGEMENT</div>
                  <ul className="text-xs space-y-2 text-muted-foreground font-mono">
                    <li><span className="text-primary font-bold">PK</span> UserID</li>
                    <li><span className="text-amber-500 font-bold">FK</span> RoleID</li>
                    <li>Email (Unique)</li>
                    <li>PasswordHash</li>
                  </ul>
                </div>

                <div className="flex justify-center"><ArrowRight className="h-4 w-4 text-muted-foreground rotate-90" /></div>

                <div className="bg-background/80 backdrop-blur-sm p-4 rounded-xl border border-border shadow-sm">
                  <div className="font-bold text-sm text-indigo-500 mb-2 flex items-center gap-2"><Activity className="h-4 w-4" /> PATIENT_PROFILE</div>
                  <ul className="text-xs space-y-2 text-muted-foreground font-mono">
                    <li><span className="text-primary font-bold">PK</span> PatientID</li>
                    <li><span className="text-amber-500 font-bold">FK</span> UserID (1:1)</li>
                    <li>Demographics</li>
                    <li>MedicalHistory</li>
                  </ul>
                </div>
              </div>

              {/* Core Clinical & AI Processing */}
              <div className="space-y-4 md:mt-12">
                <div className="bg-background/80 backdrop-blur-sm p-4 rounded-xl border border-border shadow-sm border-emerald-500/30">
                  <div className="font-bold text-sm text-emerald-500 mb-2 flex items-center gap-2"><Activity className="h-4 w-4" /> HEART_EXAMINATION</div>
                  <ul className="text-xs space-y-2 text-muted-foreground font-mono">
                    <li><span className="text-primary font-bold">PK</span> ExaminationID</li>
                    <li><span className="text-amber-500 font-bold">FK</span> PatientID (1:N)</li>
                    <li>13 Clinical Features</li>
                    <li>ExaminationDate</li>
                  </ul>
                </div>

                <div className="flex justify-center"><ArrowRight className="h-4 w-4 text-muted-foreground rotate-90" /></div>

                <div className="bg-background/80 backdrop-blur-sm p-4 rounded-xl border border-border shadow-sm border-purple-500/30">
                  <div className="font-bold text-sm text-purple-500 mb-2 flex items-center gap-2"><Brain className="h-4 w-4" /> AI_PREDICTION</div>
                  <ul className="text-xs space-y-2 text-muted-foreground font-mono">
                    <li><span className="text-primary font-bold">PK</span> PredictionID</li>
                    <li><span className="text-amber-500 font-bold">FK</span> ExaminationID (1:1)</li>
                    <li>Probability Score</li>
                    <li>Confidence Score</li>
                  </ul>
                </div>
              </div>

              {/* Outputs & Explainability */}
              <div className="space-y-4">
                <div className="bg-background/80 backdrop-blur-sm p-4 rounded-xl border border-border shadow-sm">
                  <div className="font-bold text-sm text-amber-500 mb-2 flex items-center gap-2"><Share2 className="h-4 w-4" /> SHAP_EXPLANATION</div>
                  <ul className="text-xs space-y-2 text-muted-foreground font-mono">
                    <li><span className="text-primary font-bold">PK</span> SHAPID</li>
                    <li><span className="text-amber-500 font-bold">FK</span> PredictionID (1:N)</li>
                    <li>FeatureContributions</li>
                  </ul>
                </div>

                <div className="bg-background/80 backdrop-blur-sm p-4 rounded-xl border border-border shadow-sm">
                  <div className="font-bold text-sm text-emerald-500 mb-2 flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> RECOMMENDATION</div>
                  <ul className="text-xs space-y-2 text-muted-foreground font-mono">
                    <li><span className="text-primary font-bold">PK</span> RecommendationID</li>
                    <li><span className="text-amber-500 font-bold">FK</span> PredictionID (1:1)</li>
                    <li>Diet & Exercise Plans</li>
                  </ul>
                </div>
                
                <div className="bg-background/80 backdrop-blur-sm p-4 rounded-xl border border-border shadow-sm">
                  <div className="font-bold text-sm text-red-500 mb-2 flex items-center gap-2"><Database className="h-4 w-4" /> REPORT</div>
                  <ul className="text-xs space-y-2 text-muted-foreground font-mono">
                    <li><span className="text-primary font-bold">PK</span> ReportID</li>
                    <li><span className="text-amber-500 font-bold">FK</span> PredictionID (1:1)</li>
                    <li>PDF FilePath</li>
                  </ul>
                </div>
              </div>
            </div>
            
            <div className="mt-8 p-4 bg-muted/50 rounded-xl border border-border flex items-start gap-4">
                <Database className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <p className="text-sm text-muted-foreground">
                  <strong>Database Selection:</strong> PostgreSQL was chosen for its ACID compliance, robust handling of complex healthcare relationships, and seamless JSONB support for storing complex AI metadata.
                </p>
            </div>
          </div>
        </section>

        {/* API Architecture */}
        <section className="mb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">RESTful API Architecture</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">CardioAI uses a high-performance REST API built with FastAPI, enabling stateless communication, JWT authentication, and automatic OpenAPI documentation.</p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* API Endpoints Map */}
            <div className="space-y-4">
              <h3 className="font-bold text-xl mb-4">Core Endpoints (v1)</h3>
              
              <div className="bg-card border border-border p-4 rounded-xl flex items-center justify-between group hover:border-primary/50 transition-colors">
                <div className="flex items-center gap-4">
                  <Badge className="bg-blue-500 hover:bg-blue-600 w-16 justify-center">POST</Badge>
                  <code className="text-sm font-mono">/api/v1/auth/login</code>
                </div>
                <Lock className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              
              <div className="bg-card border border-border p-4 rounded-xl flex items-center justify-between group hover:border-primary/50 transition-colors">
                <div className="flex items-center gap-4">
                  <Badge className="bg-emerald-500 hover:bg-emerald-600 w-16 justify-center">GET</Badge>
                  <code className="text-sm font-mono">/api/v1/patients/{"{id}"}</code>
                </div>
                <Activity className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              
              <div className="bg-card border border-border p-4 rounded-xl flex items-center justify-between group hover:border-primary/50 transition-colors">
                <div className="flex items-center gap-4">
                  <Badge className="bg-purple-500 hover:bg-purple-600 w-16 justify-center">POST</Badge>
                  <code className="text-sm font-mono">/api/v1/predictions</code>
                </div>
                <Brain className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              
              <div className="bg-card border border-border p-4 rounded-xl flex items-center justify-between group hover:border-primary/50 transition-colors">
                <div className="flex items-center gap-4">
                  <Badge className="bg-amber-500 hover:bg-amber-600 w-16 justify-center">GET</Badge>
                  <code className="text-sm font-mono">/api/v1/reports/{"{id}"}</code>
                </div>
                <Share2 className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </div>
            
            {/* API Features & Standards */}
            <div className="space-y-6">
              <h3 className="font-bold text-xl mb-4">API Standards</h3>
              <Card className="glass-card">
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-primary/10 rounded-lg shrink-0 mt-1"><Server className="h-5 w-5 text-primary" /></div>
                    <div>
                      <h4 className="font-bold">FastAPI & Pydantic</h4>
                      <p className="text-sm text-muted-foreground mt-1">High-performance asynchronous request handling with strict request/response validation.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-primary/10 rounded-lg shrink-0 mt-1"><Lock className="h-5 w-5 text-primary" /></div>
                    <div>
                      <h4 className="font-bold">Stateless JWT Auth</h4>
                      <p className="text-sm text-muted-foreground mt-1">Every request is authenticated independently using Bearer Tokens, enabling horizontal scaling.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-primary/10 rounded-lg shrink-0 mt-1"><Share2 className="h-5 w-5 text-primary" /></div>
                    <div>
                      <h4 className="font-bold">OpenAPI (Swagger UI)</h4>
                      <p className="text-sm text-muted-foreground mt-1">Automatically generated interactive documentation following OpenAPI Specification 3.x.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="mb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Security Architecture</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Protecting sensitive healthcare data at every layer using enterprise-grade security protocols.</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <Card className="glass-card border-emerald-500/20 bg-emerald-500/5">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-emerald-500/20 rounded-lg"><Shield className="h-6 w-6 text-emerald-500" /></div>
                  <CardTitle>Data Protection</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-sm">JWT Authentication</div>
                    <div className="text-xs text-muted-foreground">Stateless, cryptographically signed tokens for secure API communication.</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-sm">bcrypt Password Hashing</div>
                    <div className="text-xs text-muted-foreground">One-way salted hashing prevents unauthorized credential access.</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-sm">Input Validation & XSS Prevention</div>
                    <div className="text-xs text-muted-foreground">Pydantic strict validation and React automatic HTML escaping.</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-indigo-500/20 bg-indigo-500/5">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-indigo-500/20 rounded-lg"><Server className="h-6 w-6 text-indigo-500" /></div>
                  <CardTitle>Access Control</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-indigo-500 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-sm">Role-Based Access Control (RBAC)</div>
                    <div className="text-xs text-muted-foreground">Strict separation between Patient, Doctor, and Administrator views.</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-indigo-500 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-sm">SQL Injection Protection</div>
                    <div className="text-xs text-muted-foreground">SQLAlchemy ORM with parameterized queries protects the database layer.</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-indigo-500 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-sm">HTTPS / SSL Encryption</div>
                    <div className="text-xs text-muted-foreground">End-to-end encryption for all network traffic and API requests.</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Requirement Traceability Matrix */}
        <section className="mb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Requirement Traceability Matrix</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Tracking the implementation status of core system capabilities across the SDLC.</p>
          </div>
          
          <div className="max-w-4xl mx-auto glass-card rounded-3xl border border-border/50 p-6 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase bg-muted/50 border-b border-border">
                  <tr>
                    <th className="px-4 py-3">Requirement</th>
                    <th className="px-4 py-3">Module</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  <tr className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">User & JWT Auth</td>
                    <td className="px-4 py-3 text-muted-foreground">Authentication</td>
                    <td className="px-4 py-3"><Badge variant="outline" className="border-red-500/50 text-red-500">High</Badge></td>
                    <td className="px-4 py-3"><Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20">Implemented</Badge></td>
                  </tr>
                  <tr className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">Clinical Data Collection</td>
                    <td className="px-4 py-3 text-muted-foreground">Clinical Data</td>
                    <td className="px-4 py-3"><Badge variant="outline" className="border-red-500/50 text-red-500">High</Badge></td>
                    <td className="px-4 py-3"><Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20">Implemented</Badge></td>
                  </tr>
                  <tr className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">Heart Disease Prediction</td>
                    <td className="px-4 py-3 text-muted-foreground">AI Engine</td>
                    <td className="px-4 py-3"><Badge variant="outline" className="border-red-500/50 text-red-500">High</Badge></td>
                    <td className="px-4 py-3"><Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20">Implemented</Badge></td>
                  </tr>
                  <tr className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">Explainable AI (SHAP)</td>
                    <td className="px-4 py-3 text-muted-foreground">SHAP Module</td>
                    <td className="px-4 py-3"><Badge variant="outline" className="border-red-500/50 text-red-500">High</Badge></td>
                    <td className="px-4 py-3"><Badge variant="secondary">In Progress</Badge></td>
                  </tr>
                  <tr className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">Personalized Recommendations</td>
                    <td className="px-4 py-3 text-muted-foreground">Recommendation Engine</td>
                    <td className="px-4 py-3"><Badge variant="outline" className="border-red-500/50 text-red-500">High</Badge></td>
                    <td className="px-4 py-3"><Badge variant="secondary">In Progress</Badge></td>
                  </tr>
                  <tr className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">Dashboard Analytics</td>
                    <td className="px-4 py-3 text-muted-foreground">Dashboard Module</td>
                    <td className="px-4 py-3"><Badge variant="outline" className="border-amber-500/50 text-amber-500">Medium</Badge></td>
                    <td className="px-4 py-3"><Badge variant="secondary">In Progress</Badge></td>
                  </tr>
                  <tr className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">ECG & Wearables</td>
                    <td className="px-4 py-3 text-muted-foreground">IoT & ECG Module</td>
                    <td className="px-4 py-3"><Badge variant="outline" className="border-blue-500/50 text-blue-500">Low</Badge></td>
                    <td className="px-4 py-3"><Badge variant="outline">Planned (V5)</Badge></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Tech Stack Grid */}
        <section className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-3">Technology Stack Mapping</h2>
          <p className="text-muted-foreground text-center mb-10">Built with battle-tested, open-source technologies for maximum performance and reliability</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {TECH_STACK.map((cat, i) => (
              <div key={i}>
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                  {cat.icon}
                  <span className="truncate">{cat.category.split(' (')[0]}</span>
                </h3>
                <div className="space-y-3">
                  {cat.items.map((item, j) => (
                    <div key={j} className="flex items-start gap-3 p-3 rounded-xl bg-card border border-border/50 hover:border-primary/30 transition-colors shadow-sm">
                      <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                      <div>
                        <div className="font-semibold text-sm">{item.name}</div>
                        <div className="text-xs text-muted-foreground">{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="text-center glass-card rounded-3xl p-12 border border-border/50 mt-12 mx-4 md:mx-0">
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 rounded-full">Try It Now</Badge>
          <h2 className="text-3xl font-bold mb-4">Experience the Architecture in Action</h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">Input your clinical data and see our ensemble AI make a real-time prediction with full SHAP explanations.</p>
          <Link href={ROUTES.PREDICTION}>
            <Button size="lg" className="rounded-full shadow-lg shadow-primary/25">
              Start Prediction <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
