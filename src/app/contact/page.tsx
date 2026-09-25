'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2, MessageSquare, HeartPulse, Building2, User } from 'lucide-react';

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } };
const staggerContainer = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };

const CONTACT_TYPES = [
  { icon: User, label: "Patient Support", desc: "Questions about your health data, predictions, or account" },
  { icon: HeartPulse, label: "Clinical Partnership", desc: "Hospitals and doctors interested in deploying CardioAI" },
  { icon: Building2, label: "Enterprise Sales", desc: "Large-scale hospital network or system integrations" },
  { icon: MessageSquare, label: "General Enquiry", desc: "Press, research collaboration, or anything else" },
];

const FAQ = [
  { q: "Is CardioAI a replacement for a doctor?", a: "No. CardioAI is a clinical decision support tool. It provides AI-assisted risk assessment to complement, not replace, the judgment of qualified medical professionals. Always consult a doctor for medical decisions." },
  { q: "How accurate is the AI prediction?", a: "Our XGBoost ensemble achieves 99.1% accuracy on the UCI Heart Disease test set (5-fold cross-validation). However, individual prediction accuracy depends on the quality of input data provided." },
  { q: "Is my health data secure?", a: "Yes. All data is encrypted with AES-256 at rest and TLS 1.3 in transit. We are HIPAA-compliant and never sell or share patient data. Role-based access controls ensure only authorized users see your data." },
  { q: "Can hospitals integrate CardioAI with their EHR system?", a: "Yes! We provide REST APIs and HL7 FHIR-compatible data exchange. Our enterprise team will assist with integration, staff training, and custom deployment configurations." },
  { q: "What data do I need for a prediction?", a: "You need 17 clinical parameters including age, blood pressure, cholesterol, ECG readings, and lifestyle factors. Most of these are available from a standard annual health checkup." },
  { q: "Is the service free?", a: "Basic AI predictions are free for patients. Advanced features (detailed reports, history tracking, doctor consultations) are available via subscription plans. Hospital and enterprise plans are custom-priced." },
];

export default function ContactPage() {
  const [submitted, setSubmitted] = React.useState(false);
  const [selectedType, setSelectedType] = React.useState(0);
  const [openFaq, setOpenFaq] = React.useState<number | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-green-500/10 rounded-full blur-[150px] -z-10 translate-x-1/4 -translate-y-1/4" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[100px] -z-10" />

      <div className="container mx-auto px-4 md:px-6">
        {/* Header */}
        <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="text-center max-w-3xl mx-auto mb-16">
          <motion.div variants={fadeUp}><Badge className="mb-4 bg-green-500/10 text-green-600 border-green-500/20 rounded-full">Get in Touch</Badge></motion.div>
          <motion.h1 variants={fadeUp} className="text-5xl md:text-6xl font-bold mb-6">
            We&apos;re Here to <span className="text-gradient">Help</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-xl text-muted-foreground">
            Whether you&apos;re a patient with questions, a hospital exploring integration, or a researcher interested in collaboration — our team typically responds within 24 hours.
          </motion.p>
        </motion.div>

        {/* Contact Info Cards */}
        <div className="grid md:grid-cols-4 gap-4 mb-12">
          {[
            { icon: Mail, label: "Email", value: "cardioai@rvitm.edu.in", color: "text-blue-500", bg: "bg-blue-500/10" },
            { icon: Phone, label: "Phone", value: "+91 80 2672 0085", color: "text-green-500", bg: "bg-green-500/10" },
            { icon: MapPin, label: "Location", value: "RVITM, Bengaluru", color: "text-red-500", bg: "bg-red-500/10" },
            { icon: Clock, label: "Response Time", value: "Within 24 hours", color: "text-purple-500", bg: "bg-purple-500/10" },
          ].map((c, i) => (
            <Card key={i} className="glass-card border-border/50 text-center">
              <CardContent className="p-6">
                <div className={`h-12 w-12 rounded-2xl ${c.bg} flex items-center justify-center mx-auto mb-3`}>
                  <c.icon className={`h-6 w-6 ${c.color}`} />
                </div>
                <div className="font-semibold text-sm mb-1">{c.label}</div>
                <div className="text-xs text-muted-foreground">{c.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-10 mb-20">
          {/* Contact Form */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Send Us a Message</h2>

            {/* Enquiry Type */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {CONTACT_TYPES.map((type, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedType(i)}
                  className={`p-3 rounded-xl border text-left transition-all text-sm ${selectedType === i ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card hover:border-primary/50'}`}
                >
                  <type.icon className="h-4 w-4 mb-2" />
                  <div className="font-semibold">{type.label}</div>
                  <div className="text-xs text-muted-foreground hidden md:block mt-0.5">{type.desc}</div>
                </button>
              ))}
            </div>

            {submitted ? (
              <Card className="glass-card border-green-500/30 bg-green-500/10">
                <CardContent className="p-8 text-center">
                  <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold mb-2">Message Sent!</h3>
                  <p className="text-muted-foreground">Thank you for reaching out. Our team will respond within 24 hours to <strong>your email address</strong>.</p>
                  <Button className="mt-6 rounded-full" onClick={() => setSubmitted(false)}>Send Another Message</Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="glass-card border-border/50">
                <CardContent className="p-6">
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>First Name</Label>
                        <Input placeholder="John" required />
                      </div>
                      <div className="space-y-2">
                        <Label>Last Name</Label>
                        <Input placeholder="Doe" required />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Email Address</Label>
                      <Input type="email" placeholder="john@example.com" required />
                    </div>
                    <div className="space-y-2">
                      <Label>Phone (optional)</Label>
                      <Input type="tel" placeholder="+91 98765 43210" />
                    </div>
                    <div className="space-y-2">
                      <Label>Subject</Label>
                      <Input placeholder={`Re: ${CONTACT_TYPES[selectedType].label}`} required />
                    </div>
                    <div className="space-y-2">
                      <Label>Message</Label>
                      <textarea
                        className="w-full min-h-[140px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                        placeholder="Tell us how we can help..."
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full rounded-full shadow-lg shadow-primary/25">
                      <Send className="mr-2 h-4 w-4" /> Send Message
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>

          {/* FAQ */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
            <div className="space-y-3">
              {FAQ.map((faq, i) => (
                <Card
                  key={i}
                  className={`glass-card border-border/50 cursor-pointer transition-all ${openFaq === i ? 'border-primary/30' : ''}`}
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-semibold text-sm leading-snug">{faq.q}</h3>
                      <span className={`text-primary font-bold text-lg shrink-0 transition-transform ${openFaq === i ? 'rotate-45' : ''}`}>+</span>
                    </div>
                    {openFaq === i && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="text-muted-foreground text-sm mt-3 leading-relaxed"
                      >
                        {faq.a}
                      </motion.p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Map placeholder */}
            <div className="mt-8 rounded-2xl overflow-hidden border border-border/50 bg-muted/40 aspect-video flex items-center justify-center relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5" />
              <div className="text-center z-10">
                <MapPin className="h-10 w-10 text-primary mx-auto mb-3" />
                <div className="font-semibold">RVITM Campus, CA 17, 36th Cross Rd</div>
                <div className="text-sm text-muted-foreground">Vijayanagar, Bengaluru, Karnataka 560059</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
