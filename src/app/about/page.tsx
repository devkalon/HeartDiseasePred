'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HeartPulse, Target, Eye, Users, Lightbulb, Award, BookOpen, ChevronRight, Globe, AlertTriangle, ShieldCheck, Activity, Brain, Server, Share2, Layers, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/lib/constants';

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } };
const staggerContainer = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };

const TEAM = [
  {
    name: "Kartik G",
    role: "Project Lead & AI Architect",
    avatar: "KG",
    emoji: "👨‍💼",
    bio: "Leads the CardioAI project end-to-end — from system architecture and AI integration to final decision-making. Designed the full-stack platform and orchestrated the ensemble learning pipeline.",
    skills: ["System Architecture", "AI Integration", "Next.js", "FastAPI"],
    gradient: "from-primary to-red-700"
  },
  {
    name: "Kalavathi V A",
    role: "Data Engineer & Documentation",
    avatar: "KV",
    emoji: "📊",
    bio: "Responsible for dataset collection, preprocessing, and exploratory data analysis (EDA). Maintains comprehensive project documentation and ensures data quality across the pipeline.",
    skills: ["Dataset EDA", "Preprocessing", "Pandas", "Documentation"],
    gradient: "from-purple-500 to-indigo-600"
  },
  {
    name: "Suraj",
    role: "AI/ML Engineer",
    avatar: "SJ",
    emoji: "🤖",
    bio: "Builds and trains the ensemble AI models including XGBoost, Neural Networks, and Random Forest. Implements evaluation metrics, cross-validation, and SHAP-based Explainable AI features.",
    skills: ["XGBoost", "TensorFlow", "SHAP", "scikit-learn"],
    gradient: "from-blue-500 to-cyan-600"
  },
  {
    name: "Pruthvi",
    role: "Full Stack Developer",
    avatar: "PV",
    emoji: "💻",
    bio: "Handles backend development, frontend integration, database design, REST APIs, and deployment. Ensures the platform runs seamlessly across all four role-based dashboards.",
    skills: ["Backend Dev", "Database", "REST APIs", "Deployment"],
    gradient: "from-green-500 to-emerald-700"
  },
];

const SPRINT_TIMELINE = [
  { sprint: "Sprint 0", title: "Project Planning", desc: "Define project vision, scope, roadmap, technology stack, risk analysis, architecture, and timeline.", icon: BookOpen },
  { sprint: "Sprint 1-2", title: "Research & Dataset Eval", desc: "Review research papers, select Version 1 datasets, and perform exploratory data analysis (EDA).", icon: Lightbulb },
  { sprint: "Sprint 3-4", title: "Design & Database", desc: "Design software architecture, UI wireframes, API structure, and implement PostgreSQL schema.", icon: Layers },
  { sprint: "Sprint 5", title: "AI Model Development", desc: "Data preprocessing, feature engineering, model training, ensemble learning, and Explainable AI integration.", icon: Brain },
  { sprint: "Sprint 6", title: "Backend Development", desc: "Develop REST APIs, authentication (JWT), patient management, report generation.", icon: Server },
  { sprint: "Sprint 7", title: "Frontend Development", desc: "Develop React.js user interface, dashboards, forms, and report pages.", icon: Share2 },
  { sprint: "Sprint 8", title: "System Integration", desc: "Integrate frontend, backend, AI model, database, authentication, and reporting modules.", icon: Activity },
  { sprint: "Sprint 9-10", title: "Testing & Validation", desc: "Unit testing, integration testing, bug fixing, documentation, and final project submission.", icon: ShieldCheck },
];

const DISEASE_ROADMAP = [
  { version: "V1", title: "General Heart Disease", desc: "Binary risk prediction based on structured clinical parameters.", status: "Implemented", color: "bg-green-500/10 text-green-500 border-green-500/20" },
  { version: "V2", title: "Cardiac Arrhythmia & MI", desc: "Multi-class classification for Arrhythmia and Heart Attack risk.", status: "Planned", color: "bg-purple-500/10 text-purple-500 border-purple-500/20" },
  { version: "V3", title: "Heart Failure & Hypertensive", desc: "Prediction for heart failure and hypertensive heart diseases.", status: "Planned", color: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
  { version: "V4", title: "Valvular & Congenital", desc: "Advanced prediction for valve diseases and congenital defects.", status: "Planned", color: "bg-amber-500/10 text-amber-500 border-amber-500/20" },
  { version: "V5", title: "Multi-Disease Platform", desc: "Combined prediction platform with medical image integration.", status: "Planned", color: "bg-red-500/10 text-red-500 border-red-500/20" },
];

const MODULES = [
  { name: "Authentication", desc: "Secure login, registration, and JWT sessions." },
  { name: "Patient Management", desc: "Manage patient profiles and clinical records." },
  { name: "Clinical Data Collection", desc: "Collect structured clinical parameters." },
  { name: "Data Preprocessing", desc: "Clean, scale, and encode data for AI." },
  { name: "AI Prediction Engine", desc: "Predict risk using ensemble ML models." },
  { name: "Explainable AI", desc: "Provide SHAP feature importance." },
  { name: "Recommendation Engine", desc: "Generate personalized health advice." },
  { name: "Report Generation", desc: "Create downloadable PDF summaries." },
  { name: "Dashboards", desc: "Role-based views for Admin, Doctor, Patient." },
  { name: "Admin Panel", desc: "Manage users, datasets, and system settings." },
];

const RISKS = [
  { risk: "Small dataset size", impact: "High", mitigation: "Use multiple public datasets and cross-validation." },
  { risk: "Overfitting / Imbalance", impact: "High", mitigation: "Apply SMOTE, regularization, dropout, and early stopping." },
  { risk: "Security vulnerabilities", impact: "High", mitigation: "Implement JWT, password hashing, HTTPS, and secure APIs." },
  { risk: "Low model accuracy", impact: "Medium", mitigation: "Experiment with multiple models and ensemble learning." },
  { risk: "Integration issues", impact: "Medium", mitigation: "Follow modular architecture and perform integration testing." },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-24 pb-20 overflow-x-hidden">
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px] -z-10 -translate-x-1/4 -translate-y-1/4" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-orange-500/10 rounded-full blur-[120px] -z-10" />

      <div className="container mx-auto px-4 md:px-6">
        {/* Hero */}
        <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="text-center max-w-4xl mx-auto mb-20">
          <motion.div variants={fadeUp}><Badge className="mb-4 bg-primary/10 text-primary border-primary/20 rounded-full">Our Story</Badge></motion.div>
          <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl font-bold mb-6">
            We&apos;re on a Mission to <span className="text-gradient">Save Hearts</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Cardiovascular disease kills 17.9 million people every year — most of which are preventable with early detection. CardioAI exists to make state-of-the-art cardiac risk prediction accessible to everyone, everywhere.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <span className="text-lg">📍</span>
            <span className="font-medium">RV Institute of Technology & Management (RVITM), Bengaluru, Karnataka</span>
          </motion.div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-20">
          {[
            { val: "17.9M", label: "CVD deaths per year", sub: "Global WHO statistic" },
            { val: "80%", label: "Are preventable", sub: "With early detection" },
            { val: "99.1%", label: "Our model accuracy", sub: "On UCI test set" },
            { val: "10", label: "Core System Modules", sub: "Modular architecture" },
          ].map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card rounded-2xl p-6 text-center border border-border/50 shadow-sm"
            >
              <div className="text-3xl md:text-4xl font-bold text-primary mb-1">{s.val}</div>
              <div className="font-semibold text-sm">{s.label}</div>
              <div className="text-xs text-muted-foreground">{s.sub}</div>
            </motion.div>
          ))}
        </div>

        {/* Mission & Vision */}
        <section className="grid md:grid-cols-2 gap-8 mb-24">
          <Card className="glass-card border-border/50 p-2 shadow-md hover:border-primary/30 transition-colors">
            <CardContent className="p-8">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                <Target className="h-6 w-6 text-primary" />
              </div>
              <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
              <p className="text-muted-foreground leading-relaxed text-lg">
                To democratize access to world-class cardiovascular risk assessment by combining AI with clinical expertise — making early heart disease detection available to any patient with a smartphone and any doctor in any hospital around the world.
              </p>
            </CardContent>
          </Card>
          <Card className="glass-card border-border/50 p-2 shadow-md hover:border-secondary/30 transition-colors">
            <CardContent className="p-8">
              <div className="h-12 w-12 rounded-2xl bg-secondary/10 flex items-center justify-center mb-6">
                <Eye className="h-6 w-6 text-secondary" />
              </div>
              <h2 className="text-2xl font-bold mb-4">Our Vision</h2>
              <p className="text-muted-foreground leading-relaxed text-lg">
                A world where no patient learns about their heart condition too late. By 2030, we aim to be the AI backbone for cardiovascular prevention programs in 100+ hospitals, reaching millions with actionable, personalized risk insights.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Disease Roadmap */}
        <section className="mb-24">
          <div className="text-center mb-12">
            <Badge className="mb-3 bg-purple-500/10 text-purple-600 border-purple-500/20 rounded-full">Evolution</Badge>
            <h2 className="text-3xl font-bold mb-4">Disease Implementation Roadmap</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">CardioAI is designed to scale from general heart disease risk to highly specific cardiovascular condition prediction.</p>
          </div>
          
          <div className="grid md:grid-cols-5 gap-4">
            {DISEASE_ROADMAP.map((phase, i) => (
              <Card key={i} className="glass-card border-border/50 hover:shadow-md transition-shadow relative overflow-hidden group">
                <div className={`absolute top-0 left-0 w-full h-1 ${phase.color.split(' ')[0].replace('/10', '')}`} />
                <CardContent className="p-5">
                  <Badge className={`mb-4 ${phase.color}`}>{phase.version}</Badge>
                  <h3 className="font-bold text-base mb-2 leading-tight group-hover:text-primary transition-colors">{phase.title}</h3>
                  <p className="text-xs text-muted-foreground mb-4">{phase.desc}</p>
                  <div className="text-xs font-semibold flex items-center gap-1.5 mt-auto">
                    {phase.status === 'Implemented' ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> : <Activity className="h-3.5 w-3.5 text-muted-foreground" />}
                    <span className={phase.status === 'Implemented' ? 'text-green-500' : 'text-muted-foreground'}>{phase.status}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Module Breakdown */}
        <section className="mb-24">
          <h2 className="text-3xl font-bold text-center mb-4">System Modules</h2>
          <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">A highly modular architecture ensures CardioAI is maintainable, scalable, and ready for future feature expansion.</p>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {MODULES.map((mod, i) => (
              <div key={i} className="p-4 bg-card border border-border/50 rounded-xl hover:border-primary/30 transition-colors shadow-sm">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                  <Layers className="h-4 w-4 text-primary" />
                </div>
                <h3 className="font-bold text-sm mb-1">{mod.name}</h3>
                <p className="text-xs text-muted-foreground">{mod.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Sprint Timeline */}
        <section className="mb-24">
          <h2 className="text-3xl font-bold text-center mb-4">Development Timeline</h2>
          <p className="text-muted-foreground text-center mb-12">From research to real-world impact across 10 structured sprints.</p>
          <div className="relative max-w-4xl mx-auto px-4">
            <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary/50 via-secondary/50 to-green-500/50 -translate-x-1/2" />
            <div className="space-y-10">
              {SPRINT_TIMELINE.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className={`flex items-start gap-6 md:gap-12 relative z-10 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} pl-16 md:pl-0`}
                >
                  <div className={`${i % 2 === 0 ? 'md:text-right md:items-end' : ''} md:w-5/12 flex flex-col`}>
                    <Badge className="mb-2 bg-primary/10 text-primary border-primary/20 w-fit">{item.sprint}</Badge>
                    <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
                  </div>
                  
                  <div className="absolute left-0 md:relative md:left-auto md:w-2/12 flex justify-center shrink-0">
                    <div className="h-14 w-14 rounded-full bg-background border-4 border-primary flex items-center justify-center shadow-lg mx-auto">
                      <item.icon className="h-6 w-6 text-primary" />
                    </div>
                  </div>
                  
                  <div className="md:w-5/12 hidden md:block" />
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Risk Analysis */}
        <section className="mb-24">
          <div className="glass-card rounded-3xl p-8 border border-border/50 max-w-4xl mx-auto shadow-md">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-red-500/10 rounded-xl">
                <AlertTriangle className="h-6 w-6 text-red-500" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Risk Management</h2>
                <p className="text-muted-foreground">Proactive strategies to ensure platform reliability.</p>
              </div>
            </div>
            
            <div className="space-y-4">
              {RISKS.map((risk, i) => (
                <div key={i} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-background border border-border/50 rounded-xl gap-4">
                  <div>
                    <div className="font-semibold">{risk.risk}</div>
                    <div className="text-sm text-muted-foreground">{risk.mitigation}</div>
                  </div>
                  <Badge variant={risk.impact === 'High' ? 'destructive' : 'secondary'} className="w-fit shrink-0">
                    {risk.impact} Impact
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="mb-20">
          <div className="text-center mb-10">
            <Badge className="mb-3 bg-orange-500/10 text-orange-600 border-orange-500/20 rounded-full">🚀 Our Team</Badge>
            <h2 className="text-3xl font-bold mb-2">CardioAI Development Team</h2>
            <p className="text-muted-foreground">Built at RVITM Bengaluru — by students, for humanity.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {TEAM.map((member, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="glass-card border-border/50 h-full text-center hover:-translate-y-1 hover:shadow-xl transition-all duration-300 group">
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="text-3xl mb-3">{member.emoji}</div>
                    <div className={`h-16 w-16 rounded-full bg-gradient-to-br ${member.gradient} flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl shadow-lg group-hover:scale-105 transition-transform`}>
                      {member.avatar}
                    </div>
                    <h3 className="font-bold text-lg mb-0.5">{member.name}</h3>
                    <p className="text-primary text-xs font-semibold mb-3 leading-snug">{member.role}</p>
                    <p className="text-muted-foreground text-xs leading-relaxed mb-4 flex-1">{member.bio}</p>
                    <div className="flex flex-wrap justify-center gap-1.5 mt-auto">
                      {member.skills.map((sk, j) => (
                        <Badge key={j} variant="outline" className="text-[10px]">{sk}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Institution Banner */}
          <div className="mt-10 p-6 rounded-2xl bg-gradient-to-r from-primary/10 via-orange-500/10 to-secondary/10 border border-primary/20 text-center max-w-4xl mx-auto">
            <div className="text-2xl mb-2">🏛️</div>
            <h3 className="font-bold text-lg mb-1">RV Institute of Technology & Management</h3>
            <p className="text-muted-foreground text-sm">Bengaluru, Karnataka, India · BE Computer Science & Engineering (AI/ML)</p>
          </div>
        </section>

        {/* CTA */}
        <div className="text-center glass-card rounded-3xl p-12 border border-border/50 relative overflow-hidden mt-12 mx-4 md:mx-0 shadow-lg">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5 -z-10" />
          <HeartPulse className="h-14 w-14 text-primary mx-auto mb-6" />
          <h2 className="text-3xl font-bold mb-4">Join Us in Saving Hearts</h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">Whether you&apos;re a patient, doctor, hospital, or researcher — CardioAI has a role for you.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href={ROUTES.REGISTER}>
              <Button size="lg" className="rounded-full shadow-lg shadow-primary/25">Get Started Free <ChevronRight className="ml-2 h-4 w-4" /></Button>
            </Link>
            <Link href={ROUTES.CONTACT}>
              <Button size="lg" variant="outline" className="rounded-full bg-background/50 backdrop-blur-sm hover:bg-background">Contact Our Team</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
