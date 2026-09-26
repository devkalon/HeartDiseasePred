'use client';

import React from 'react';
import { DoctorLayout } from '@/components/layout/doctor-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Users, Search, ChevronRight, AlertTriangle, CheckCircle2, Minus, Loader2, Stethoscope, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const riskBg = (l: string) =>
  l === 'high' || l === 'critical'
    ? 'bg-red-500/10 text-red-500 border-red-500/20'
    : l === 'medium'
    ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
    : 'bg-green-500/10 text-green-500 border-green-500/20';

const RiskIcon = ({ level }: { level: string }) =>
  level === 'high' || level === 'critical' ? (
    <AlertTriangle className="h-3.5 w-3.5" />
  ) : level === 'low' ? (
    <CheckCircle2 className="h-3.5 w-3.5" />
  ) : (
    <Minus className="h-3.5 w-3.5" />
  );

export default function DoctorPatientsPage() {
  const [search, setSearch] = React.useState('');
  const [filter, setFilter] = React.useState('all');
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [patients, setPatients] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function loadPatients() {
      try {
        setLoading(true);
        const res = await fetch('/api/admin/patients');
        if (res.ok) {
          const data = await res.json();
          setPatients(data.patients || []);
          if (data.patients && data.patients.length > 0) {
            setSelectedId(data.patients[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load patient roster:', err);
      } finally {
        setLoading(false);
      }
    }
    loadPatients();
  }, []);

  const filtered = patients.filter((p) => {
    const name = p.user?.name || '';
    const diag = p.currentDiagnosis || '';
    const hist = p.medicalHistory || '';
    const matchSearch =
      name.toLowerCase().includes(search.toLowerCase()) ||
      diag.toLowerCase().includes(search.toLowerCase()) ||
      hist.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || p.riskLevel === filter || p.status === filter;
    return matchSearch && matchFilter;
  });

  const selectedPatient = patients.find((p) => p.id === selectedId) || patients[0];

  return (
    <DoctorLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Users className="h-6 w-6 text-primary" />
              Patient Clinical Roster
            </h1>
            <p className="text-muted-foreground text-sm">
              Verified clinical patients registered in database — {patients.length} total on record
            </p>
          </div>
          <Link href="/prediction">
            <Button size="sm" className="h-8 text-xs font-semibold">
              <Stethoscope className="mr-1.5 h-3.5 w-3.5" />
              Launch Assessment
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-48 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, diagnosis, history..."
              className="pl-9 h-8 text-xs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {['all', 'high', 'medium', 'low', 'critical'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-md text-xs font-medium border transition-all capitalize ${
                filter === f
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card border-border text-muted-foreground hover:border-primary/50'
              }`}
            >
              {f}
            </button>
          ))}
          <Badge variant="outline" className="ml-auto text-[10px] font-mono">
            {filtered.length} SHOWN
          </Badge>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[300px] gap-2">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
            <p className="text-xs font-mono text-muted-foreground">Retrieving authorized patient records...</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Patient List (2 cols) */}
            <div className="lg:col-span-2 space-y-3">
              {filtered.length > 0 ? (
                filtered.map((p) => {
                  const latestPred = p.user?.predictions?.[0];
                  const riskPct = latestPred ? Math.round((latestPred.confidence ?? 0) * 100) : null;
                  const isSelected = p.id === selectedId;

                  return (
                    <div
                      key={p.id}
                      onClick={() => setSelectedId(p.id)}
                      className={`p-4 rounded-lg border transition-all cursor-pointer text-xs ${
                        isSelected
                          ? 'border-primary ring-1 ring-primary bg-card'
                          : 'border-border bg-card/60 hover:bg-card hover:border-border/80'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-foreground">{p.user?.name || 'Patient'}</span>
                            <span className="text-[10px] font-mono text-muted-foreground">
                              MRN: {p.user?.id ? p.user.id.slice(0, 8) : p.id.slice(0, 8)}
                            </span>
                            <Badge className={`text-[9px] font-mono border uppercase ${riskBg(p.riskLevel)}`}>
                              <RiskIcon level={p.riskLevel} />
                              <span className="ml-1">{p.riskLevel}</span>
                            </Badge>
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {p.age ? `${p.age} Y` : 'Age unrecorded'} &bull; {p.gender || 'Sex unrecorded'} &bull; Blood: {p.bloodGroup || 'O+'} &bull;{' '}
                            {p.currentDiagnosis || p.medicalHistory || 'No active chronic condition'}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-lg font-bold font-mono text-foreground">
                            {riskPct !== null ? `${riskPct}%` : 'Unassessed'}
                          </div>
                          <div className="text-[10px] text-muted-foreground">CAD Probability</div>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center border border-dashed border-border rounded-lg text-xs text-muted-foreground">
                  No registered patients matched your query.
                </div>
              )}
            </div>

            {/* Selected Patient Dossier (1 col) */}
            <div>
              {selectedPatient ? (
                <Card className="border-border bg-card shadow-xs sticky top-20 text-xs">
                  <CardHeader className="pb-3 border-b border-border/70">
                    <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center justify-between">
                      <span>Clinical Dossier</span>
                      <Badge variant="outline" className="text-[9px] font-mono uppercase">
                        {selectedPatient.status || 'stable'}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4">
                    <div>
                      <h3 className="font-bold text-base text-foreground">{selectedPatient.user?.name}</h3>
                      <p className="text-[11px] text-muted-foreground">{selectedPatient.user?.email}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 p-3 rounded-md bg-muted/20 border border-border text-[11px]">
                      <div>
                        <span className="text-muted-foreground">Age / Sex:</span>
                        <div className="font-medium text-foreground font-mono">
                          {selectedPatient.age || 'N/A'} Y / {selectedPatient.gender || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Blood Group:</span>
                        <div className="font-medium text-foreground font-mono">{selectedPatient.bloodGroup || 'N/A'}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Registered:</span>
                        <div className="font-medium text-foreground">
                          {new Date(selectedPatient.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Health Score:</span>
                        <div className="font-medium text-foreground font-mono">
                          {selectedPatient.healthScore ? `${selectedPatient.healthScore}/100` : 'Pending'}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="font-semibold text-foreground">Documented Medical History</span>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        {selectedPatient.medicalHistory || 'No documented prior cardiovascular incidents or chronic diagnoses.'}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <span className="font-semibold text-foreground">Current Active Diagnosis</span>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        {selectedPatient.currentDiagnosis || 'Stable ambulatory observation.'}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-border">
                      <Link href={`/prediction?patientUserId=${selectedPatient.user?.id || selectedPatient.userId}`}>
                        <Button className="w-full h-8 text-xs font-semibold justify-between">
                          <span>Launch Assessment for this Patient</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="p-8 text-center border border-dashed border-border rounded-lg text-xs text-muted-foreground">
                  Select a patient to inspect clinical details.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DoctorLayout>
  );
}
