'use client';

import React, { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layout/admin-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Users, Search, Plus, AlertTriangle, CheckCircle2, Activity, Heart, Building, RefreshCw, Trash2, Eye, X, Stethoscope } from 'lucide-react';

interface PatientItem {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone?: string;
  age: number;
  gender: string;
  bloodGroup: string;
  city?: string;
  address?: string;
  medicalHistory?: string;
  currentDiagnosis?: string;
  healthScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  status: string;
  notes?: string;
  administration?: { id: string; name: string; code: string } | null;
  assignedDoctor?: { id: string; name: string; specialization: string } | null;
  latestPrediction?: {
    id: string;
    prediction: number;
    confidence: number;
    riskLevel: string;
    createdAt: string;
    trestbps: number;
    chol: number;
    thalach: number;
  } | null;
  updatedAt: string;
}

export default function AdminPatientsPage() {
  const [patients, setPatients] = useState<PatientItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientItem | null>(null);
  const [administrations, setAdministrations] = useState<{ id: string; name: string; code: string }[]>([]);
  const [doctors, setDoctors] = useState<{ id: string; name: string; specialization: string; administrationId:string }[]>([]);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    age: 50,
    gender: 'male',
    bloodGroup: 'O+',
    phone: '',
    city: '',
    medicalHistory: '',
    currentDiagnosis: '',
    riskLevel: 'low',
    status: 'stable',
    administrationId: '',
    assignedDoctorId: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchPatients = React.useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/patients?risk=${riskFilter}&status=${statusFilter}&search=${encodeURIComponent(search)}`);
      if (res.ok) {
        const data = await res.json();
        setPatients(data.patients || []);
      }
    } catch (err) {
      console.error('Failed to fetch patients:', err);
    } finally {
      setLoading(false);
    }
  }, [search, riskFilter, statusFilter]);

  useEffect(() => {
    const controller=new AbortController();
    async function loadOptions() {
    try {
      const res = await fetch('/api/admin/administrations',{signal:controller.signal});
      if (res.ok) {
        const data = await res.json();
        setAdministrations(data.administrations || []);
        setDoctors(data.doctors || []);
        if (data.administrations?.length > 0) {
          setFormData((prev) => ({ ...prev, administrationId: prev.administrationId || data.administrations[0].id }));
        }
      }
    } catch (err) {
      if(controller.signal.aborted)return;
      console.error('Failed to load administrations/doctors:', err);
    }
  };

    void loadOptions();
    return ()=>controller.abort();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPatients();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchPatients]);

  const handleCreatePatient = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get('password');
    setSubmitting(true);
    setFeedbackMsg(null);
    try {
      const res = await fetch('/api/admin/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,password,
          age: Number(formData.age),
        }),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || 'Failed to register patient');
      }

      setFeedbackMsg({ type: 'success', text: `Patient ${formData.name} successfully registered!` });
      setIsAddOpen(false);
      setFormData({
        name: '',
        email: '',
        age: 50,
        gender: 'male',
        bloodGroup: 'O+',
        phone: '',
        city: '',
        medicalHistory: '',
        currentDiagnosis: '',
        riskLevel: 'low',
        status: 'stable',
        administrationId: administrations[0]?.id || '',
        assignedDoctorId: '',
      });
      fetchPatients();
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err instanceof Error ? err.message : 'Unable to save patient record. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (patientId: string, newStatus: string, newRisk?: string) => {
    try {
      const res = await fetch(`/api/admin/patients/${patientId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          ...(newRisk ? { riskLevel: newRisk } : {}),
        }),
      });
      if (res.ok) {
        fetchPatients();
        if (selectedPatient?.id === patientId) {
          setSelectedPatient((prev) => (prev ? { ...prev, status: newStatus } : null));
        }
      }
    } catch (err) {
      console.error('Failed to update patient:', err);
    }
  };

  const handleDeletePatient = async (patientId: string) => {
    if (!confirm('Are you sure you want to delete this patient record and all related predictions?')) return;
    try {
      const res = await fetch(`/api/admin/patients/${patientId}`, { method: 'DELETE' });
      if (res.ok) {
        setPatients((prev) => prev.filter((p) => p.id !== patientId));
        if (selectedPatient?.id === patientId) setSelectedPatient(null);
      }
    } catch (err) {
      console.error('Failed to delete patient:', err);
    }
  };

  // Aggregated Metrics
  const totalCount = patients.length;
  const highRiskCount = patients.filter((p) => p.riskLevel === 'high' || p.riskLevel === 'critical').length;
  const requiresAttentionCount = patients.filter((p) => p.status === 'requires_attention').length;
  const stableCount = patients.filter((p) => p.status === 'stable' || p.status === 'good').length;

  const riskBadge = (r: string) => {
    switch (r) {
      case 'critical':
        return 'bg-red-700/20 text-red-400 border-red-700/40';
      case 'high':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'medium':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      default:
        return 'bg-green-500/10 text-green-500 border-green-500/20';
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Users className="h-6 w-6 text-primary" /> Patient Administration
            </h1>
            <p className="text-muted-foreground text-sm">
              Live patient management registry
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchPatients}
              disabled={loading}
              className="gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </Button>
            <Button
              size="sm"
              onClick={() => setIsAddOpen(true)}
              className="gap-2 rounded-full shadow-md"
            >
              <Plus className="h-4 w-4" /> Add Patient
            </Button>
          </div>
        </div>

        {feedbackMsg && (
          <div
            className={`p-3 rounded-lg border text-sm flex items-center justify-between ${
              feedbackMsg.type === 'success'
                ? 'bg-green-500/10 border-green-500/30 text-green-500'
                : 'bg-red-500/10 border-red-500/30 text-red-500'
            }`}
          >
            <span>{feedbackMsg.text}</span>
            <button onClick={() => setFeedbackMsg(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Telemetry Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="glass-card border-border/50">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Registered</p>
                <h3 className="text-2xl font-bold mt-0.5">{totalCount}</h3>
              </div>
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">High / Critical Risk</p>
                <h3 className="text-2xl font-bold mt-0.5 text-red-500">{highRiskCount}</h3>
              </div>
              <div className="h-10 w-10 rounded-full bg-red-500/10 flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-red-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Requires Attention</p>
                <h3 className="text-2xl font-bold mt-0.5 text-amber-500">{requiresAttentionCount}</h3>
              </div>
              <div className="h-10 w-10 rounded-full bg-amber-500/10 flex items-center justify-center">
                <Activity className="h-5 w-5 text-amber-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Stable / Normal</p>
                <h3 className="text-2xl font-bold mt-0.5 text-green-500">{stableCount}</h3>
              </div>
              <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by patient name, email, or diagnosis..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <span className="text-xs text-muted-foreground whitespace-nowrap">Risk:</span>
            {['all', 'low', 'medium', 'high', 'critical'].map((r) => (
              <button
                key={r}
                onClick={() => setRiskFilter(r)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-all capitalize whitespace-nowrap ${
                  riskFilter === r
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-card border-border text-muted-foreground hover:border-primary/50'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <span className="text-xs text-muted-foreground whitespace-nowrap">Status:</span>
            {['all', 'stable', 'requires_attention', 'critical', 'good'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-all capitalize whitespace-nowrap ${
                  statusFilter === s
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-card border-border text-muted-foreground hover:border-primary/50'
                }`}
              >
                {s.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Patient Table */}
        <Card className="glass-card border-border/50 overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-border/50 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Heart className="h-4 w-4 text-red-500" /> Active Patients Roster ({patients.length})
            </CardTitle>
            <Badge variant="outline" className="text-xs">
              Database Connected
            </Badge>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            {loading ? (
              <div className="py-16 text-center text-muted-foreground flex flex-col items-center justify-center gap-2">
                <RefreshCw className="h-6 w-6 animate-spin text-primary" />
                <p className="text-sm">Loading patient records...</p>
              </div>
            ) : patients.length === 0 ? (
              <div className="py-16 text-center text-muted-foreground flex flex-col items-center justify-center">
                <Users className="h-10 w-10 text-muted-foreground/30 mb-2" />
                <p className="font-medium">No patient records match the criteria</p>
                <p className="text-xs text-muted-foreground">Try clearing filters or click &apos;Add Patient&apos; to create one.</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/50 bg-muted/20 text-muted-foreground text-xs uppercase font-medium">
                    <th className="p-3 text-left">Patient</th>
                    <th className="p-3 text-left">Demographics</th>
                    <th className="p-3 text-left">Administration & Doctor</th>
                    <th className="p-3 text-left">Diagnosis</th>
                    <th className="p-3 text-left">AI Risk Level</th>
                    <th className="p-3 text-left">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/30">
                  {patients.map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-muted/30 transition-colors cursor-pointer"
                      onClick={() => setSelectedPatient(p)}
                    >
                      <td className="p-3">
                        <div className="font-semibold text-foreground">{p.name}</div>
                        <div className="text-xs text-muted-foreground">{p.email}</div>
                      </td>
                      <td className="p-3 text-xs">
                        <div>
                          {p.age} yrs • <span className="capitalize">{p.gender}</span>
                        </div>
                        <div className="text-muted-foreground">Blood: {p.bloodGroup}</div>
                      </td>
                      <td className="p-3 text-xs">
                        <div className="flex items-center gap-1 font-medium">
                          <Building className="h-3 w-3 text-primary" />
                          {p.administration ? p.administration.name : 'Central Hub'}
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground mt-0.5">
                          <Stethoscope className="h-3 w-3" />
                          {p.assignedDoctor ? p.assignedDoctor.name : 'Unassigned'}
                        </div>
                      </td>
                      <td className="p-3 text-xs max-w-[200px] truncate">
                        <div className="font-medium text-foreground truncate">
                          {p.currentDiagnosis || 'General Evaluation'}
                        </div>
                        <div className="text-muted-foreground truncate">{p.medicalHistory || 'None recorded'}</div>
                      </td>
                      <td className="p-3">
                        <Badge className={`text-xs border capitalize ${riskBadge(p.riskLevel)}`}>
                          {p.riskLevel}
                        </Badge>
                        {p.latestPrediction && (
                          <div className="text-[10px] text-muted-foreground mt-0.5">
                            Confidence: {Math.round(p.latestPrediction.confidence * 100)}%
                          </div>
                        )}
                      </td>
                      <td className="p-3">
                        <select
                          value={p.status}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleUpdateStatus(p.id, e.target.value)}
                          className="bg-card border border-border/80 rounded-md text-xs px-2 py-1 text-foreground focus:outline-none"
                        >
                          <option value="stable">Stable</option>
                          <option value="requires_attention">Requires Attention</option>
                          <option value="critical">Critical</option>
                          <option value="good">Good</option>
                          <option value="discharged">Discharged</option>
                        </select>
                      </td>
                      <td className="p-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            onClick={() => setSelectedPatient(p)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-500/10"
                            onClick={() => handleDeletePatient(p.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>

        {/* Add Patient Modal */}
        {isAddOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <Card className="glass-card border-border max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
              <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border/50">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Plus className="h-5 w-5 text-primary" /> Register New Patient to Administration
                </CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setIsAddOpen(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={handleCreatePatient} className="space-y-4">
                  <label className="block text-xs font-semibold">
                    Initial password
                    <input className="mt-1 w-full rounded-lg border bg-background p-2" type="password"
                      name="password" required minLength={12} maxLength={72} autoComplete="new-password"
                      placeholder="At least 12 characters" />
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold mb-1 block">Full Name *</label>
                      <Input
                        required
                        placeholder="John Smith"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold mb-1 block">Email *</label>
                      <Input
                        type="email"
                        required
                        placeholder="patient@cardioai.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-semibold mb-1 block">Age *</label>
                      <Input
                        type="number"
                        min="1"
                        max="120"
                        required
                        value={formData.age}
                        onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold mb-1 block">Gender *</label>
                      <select
                        className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:outline-none"
                        value={formData.gender}
                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold mb-1 block">Blood Group</label>
                      <select
                        className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:outline-none"
                        value={formData.bloodGroup}
                        onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                      >
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                          <option key={bg} value={bg}>{bg}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold mb-1 block">Hospital / Administration</label>
                      <select
                        className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:outline-none"
                        value={formData.administrationId}
                        onChange={(e) => setFormData({ ...formData, administrationId: e.target.value, assignedDoctorId:'' })}
                      >
                        <option value="">Select Administration...</option>
                        {administrations.map((adm) => (
                          <option key={adm.id} value={adm.id}>
                            {adm.name} ({adm.code})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold mb-1 block">Assign Attending Physician</label>
                      <select
                        className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:outline-none"
                        value={formData.assignedDoctorId}
                        onChange={(e) => setFormData({ ...formData, assignedDoctorId: e.target.value })}
                      >
                        <option value="">Select Doctor...</option>
                        {doctors.filter(doc=>doc.administrationId===formData.administrationId).map((doc) => (
                          <option key={doc.id} value={doc.id}>
                            {doc.name} — {doc.specialization}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold mb-1 block">Primary Diagnosis / Condition</label>
                    <Input
                      placeholder="e.g. Essential Hypertension, Atrial Fibrillation"
                      value={formData.currentDiagnosis}
                      onChange={(e) => setFormData({ ...formData, currentDiagnosis: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold mb-1 block">Medical History</label>
                    <Input
                      placeholder="e.g. T2DM, Stent implanted 2021, Family CAD history"
                      value={formData.medicalHistory}
                      onChange={(e) => setFormData({ ...formData, medicalHistory: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold mb-1 block">Risk Level</label>
                      <select
                        className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:outline-none"
                        value={formData.riskLevel}
                        onChange={(e) => setFormData({ ...formData, riskLevel: e.target.value })}
                      >
                        <option value="low">Low Risk</option>
                        <option value="medium">Medium Risk</option>
                        <option value="high">High Risk</option>
                        <option value="critical">Critical Risk</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold mb-1 block">Care Status</label>
                      <select
                        className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:outline-none"
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      >
                        <option value="stable">Stable</option>
                        <option value="requires_attention">Requires Attention</option>
                        <option value="critical">Critical</option>
                        <option value="good">Good</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-3 border-t border-border/50">
                    <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={submitting}>
                      {submitting ? 'Registering...' : 'Register Patient'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Patient Detail Modal */}
        {selectedPatient && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <Card className="glass-card border-border max-w-2xl w-full shadow-2xl overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border/50 bg-muted/20">
                <div>
                  <CardTitle className="text-lg font-bold flex items-center gap-2">
                    <Heart className="h-5 w-5 text-red-500" /> {selectedPatient.name}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">{selectedPatient.email}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedPatient(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div className="p-3 rounded-lg bg-card border border-border/50">
                    <span className="text-xs text-muted-foreground block">Age / Gender</span>
                    <span className="font-semibold text-sm capitalize">{selectedPatient.age} yrs • {selectedPatient.gender}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-card border border-border/50">
                    <span className="text-xs text-muted-foreground block">Blood Group</span>
                    <span className="font-semibold text-sm">{selectedPatient.bloodGroup}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-card border border-border/50">
                    <span className="text-xs text-muted-foreground block">Health Score</span>
                    <span className="font-semibold text-sm text-primary">{selectedPatient.healthScore} / 100</span>
                  </div>
                  <div className="p-3 rounded-lg bg-card border border-border/50">
                    <span className="text-xs text-muted-foreground block">Risk Tier</span>
                    <Badge className={`text-xs border mt-0.5 capitalize ${riskBadge(selectedPatient.riskLevel)}`}>
                      {selectedPatient.riskLevel}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-2 bg-muted/10 p-3 rounded-lg border border-border/40 text-xs">
                  <div>
                    <span className="font-semibold text-foreground">Assigned Administration: </span>
                    <span className="text-muted-foreground">
                      {selectedPatient.administration?.name || 'Central Administration'}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">Attending Physician: </span>
                    <span className="text-muted-foreground">
                      {selectedPatient.assignedDoctor
                        ? `${selectedPatient.assignedDoctor.name} (${selectedPatient.assignedDoctor.specialization})`
                        : 'Not assigned'}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">Diagnosis: </span>
                    <span className="text-muted-foreground">{selectedPatient.currentDiagnosis || 'Standard Checkup'}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">Medical History: </span>
                    <span className="text-muted-foreground">{selectedPatient.medicalHistory || 'None specified'}</span>
                  </div>
                </div>

                {selectedPatient.latestPrediction && (
                  <div className="p-3 rounded-lg border border-primary/20 bg-primary/5 space-y-1">
                    <div className="text-xs font-bold text-primary flex items-center gap-1.5">
                      <Activity className="h-4 w-4" /> Latest AI Risk Assessment
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs pt-1 text-muted-foreground">
                      <div>BP: <strong className="text-foreground">{selectedPatient.latestPrediction.trestbps} mmHg</strong></div>
                      <div>Chol: <strong className="text-foreground">{selectedPatient.latestPrediction.chol} mg/dL</strong></div>
                      <div>Max HR: <strong className="text-foreground">{selectedPatient.latestPrediction.thalach} bpm</strong></div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" onClick={() => setSelectedPatient(null)}>
                    Close
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
