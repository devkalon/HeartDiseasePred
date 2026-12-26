'use client';

import {useRequest} from "@/lib/use-request";
import React, { useState } from 'react';
import { ManagementLayout } from '@/components/layout/management-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Stethoscope, Plus, X, AlertCircle, Loader2, Check, Mail, Phone } from 'lucide-react';

interface DoctorItem {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  isActive: boolean;
  specialization: string;
  department: string;
  patientCount: number;
  status: string;
}

export default function ManagementDoctorsPage() {
  const [doctors, setDoctors] = useState<DoctorItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Add Doctor Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('Cardiology');
  const [specialization, setSpecialization] = useState('Cardiologist');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalMsg, setModalMsg] = useState('');

  const fetchDoctors = React.useCallback(async (signal?:AbortSignal) => {
    try {
      const res = await fetch('/api/management/doctors',{signal});
      const data = await res.json();
      if (Array.isArray(data.users)) {
        const mapped: DoctorItem[] = data.users.map((u: {id:string;name:string;email:string;phone:string;isActive:boolean;doctorProfile?:{department:string;specialization:string;_count:{assignedPatients:number}}}) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          isActive: u.isActive,
          specialization: u.doctorProfile?.specialization || 'Cardiologist',
          department: u.doctorProfile?.department || 'Cardiology',
          patientCount: u.doctorProfile?._count.assignedPatients || 0,
          status: u.isActive ? 'available' : 'off-duty',
        }));
        setDoctors(mapped);
      }
    } catch (err) {
      if(signal?.aborted)return;
      console.error('Error fetching doctors:', err);
    } finally {
      if(!signal?.aborted)setIsLoading(false);
    }
  }, []);

  useRequest(fetchDoctors);

  const handleAddDoctor = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get("password");
    setIsSubmitting(true);
    setModalMsg('');

    try {
      const res = await fetch('/api/management/doctors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          role: 'doctor',
          department,
          specialization,
          password,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setModalMsg('Physician registered successfully.');
        setTimeout(() => {
          setShowAddModal(false);
          setName('');
          setEmail('');
          setPhone('');
          setModalMsg('');
          fetchDoctors();
        }, 1200);
      } else {
        setModalMsg(data.error || 'Failed to add doctor.');
      }
    } catch {
      setModalMsg('Network error while registering doctor.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableCount = doctors.filter((d) => d.status === 'available').length;
  const offDutyCount = doctors.filter((d) => d.status === 'off-duty').length;

  return (
    <ManagementLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2 text-foreground">
              <Stethoscope className="h-6 w-6 text-primary" />
              Medical Staff Directory
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Active cardiology attendings, department assignments, and clinical census.
            </p>
          </div>

          <Button
            onClick={() => setShowAddModal(true)}
            className="rounded-full shadow-xs px-4 text-xs font-medium bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Physician</span>
          </Button>
        </div>

        {/* Telemetry Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="glass-card border-border/60 text-center">
            <CardContent className="p-4">
              <div className="text-3xl font-bold text-foreground">{doctors.length}</div>
              <div className="text-xs text-muted-foreground mt-1">Total Registered Doctors</div>
            </CardContent>
          </Card>
          <Card className="glass-card border-border/60 text-center">
            <CardContent className="p-4">
              <div className="text-3xl font-bold text-emerald-500">{availableCount}</div>
              <div className="text-xs text-muted-foreground mt-1">Active / On Duty</div>
            </CardContent>
          </Card>
          <Card className="glass-card border-border/60 text-center">
            <CardContent className="p-4">
              <div className="text-3xl font-bold text-muted-foreground">{offDutyCount}</div>
              <div className="text-xs text-muted-foreground mt-1">Inactive / Off Duty</div>
            </CardContent>
          </Card>
        </div>

        {/* Doctors Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            <div className="col-span-full py-12 text-center text-xs text-muted-foreground">
              Loading physician directory...
            </div>
          ) : doctors.length === 0 ? (
            <div className="col-span-full py-12 text-center text-xs text-muted-foreground">
              No doctors found. Click &quot;Add Physician&quot; to register a medical staff member.
            </div>
          ) : (
            doctors.map((doc) => {
              const initials = doc.name
                .split(' ')
                .filter((n) => n !== 'Dr.')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase() || 'DR';

              return (
                <Card
                  key={doc.id}
                  className="glass-card border-border/60 hover:-translate-y-0.5 hover:shadow-md transition-all"
                >
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-blue-700 text-primary-foreground font-bold flex items-center justify-center shrink-0 text-sm shadow-xs">
                        {initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-sm text-foreground truncate">{doc.name}</div>
                        <div className="text-xs text-muted-foreground truncate">{doc.specialization}</div>
                        <Badge
                          className={`mt-1.5 text-[10px] border capitalize ${
                            doc.status === 'available'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                              : 'bg-muted text-muted-foreground border-border/60'
                          }`}
                        >
                          {doc.status}
                        </Badge>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-muted/30 border border-border/50 text-xs space-y-1">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Mail className="h-3 w-3 shrink-0" />
                        <span className="truncate">{doc.email}</span>
                      </div>
                      {doc.phone && (
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Phone className="h-3 w-3 shrink-0" />
                          <span>{doc.phone}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t border-border/50">
                      <span>
                        Dept: <strong className="text-foreground">{doc.department}</strong>
                      </span>
                      <span>
                        Census: <strong className="text-foreground">{doc.patientCount} records</strong>
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Add Doctor Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-card border border-border/80 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border/60">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
                    <Plus className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-foreground">Register New Physician</h3>
                    <span className="text-[11px] text-muted-foreground">Add clinician to hospital directory</span>
                  </div>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {modalMsg && (
                <div className="p-2.5 rounded-lg bg-muted text-xs font-medium text-foreground flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-primary shrink-0" />
                  <span>{modalMsg}</span>
                </div>
              )}

              <form onSubmit={handleAddDoctor} className="space-y-3.5">
                  <label className="block text-xs font-semibold">
                    Initial password
                    <input className="mt-1 w-full rounded-lg border bg-background p-2" type="password"
                      name="password" required minLength={12} maxLength={72} autoComplete="new-password"
                      placeholder="At least 12 characters" />
                  </label>
                <div className="space-y-1">
                  <Label className="text-xs">Full Name</Label>
                  <Input
                    required
                    placeholder="Dr. Rajesh Kumar"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Email Address</Label>
                  <Input
                    type="email"
                    required
                    placeholder="rajesh.kumar@cardioai.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Phone Number</Label>
                  <Input
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Department</Label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-muted/30 border border-border/80 text-xs text-foreground"
                    >
                      <option value="Cardiology">Cardiology</option>
                      <option value="Cardiovascular Surgery">Cardiovascular Surgery</option>
                      <option value="Critical Care / ICU">Critical Care / ICU</option>
                      <option value="General Medicine">General Medicine</option>
                      <option value="Radiology & Imaging">Radiology &amp; Imaging</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Specialization</Label>
                    <Input
                      placeholder="Interventional"
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value)}
                      className="h-9 text-xs"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddModal(false)}
                    disabled={isSubmitting}
                    className="rounded-xl text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={isSubmitting || !name || !email}
                    className="rounded-xl text-xs bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5"
                  >
                    {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                    <span>{isSubmitting ? 'Registering...' : 'Register Physician'}</span>
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </ManagementLayout>
  );
}
