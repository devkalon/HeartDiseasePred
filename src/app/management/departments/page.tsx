'use client';

import React, { useState, useEffect } from 'react';
import { ManagementLayout } from '@/components/layout/management-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Building2, TrendingUp, AlertCircle, Plus, X, Check } from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface DepartmentItem {
  id: string;
  name: string;
  head: string;
  doctors: number;
  patients: number;
  beds: number;
  occupied: number;
  revenue: string;
  occupancy: number;
  status: 'critical' | 'warning' | 'normal';
}

const DEFAULT_DEPARTMENTS: DepartmentItem[] = [
  { id: 'd1', name: 'Cardiology', head: 'Dr. Sarah Wilson', doctors: 8, patients: 142, beds: 40, occupied: 37, revenue: '₹8.5L', occupancy: 92, status: 'critical' },
  { id: 'd2', name: 'General Medicine', head: 'Dr. Rajesh Kumar', doctors: 12, patients: 380, beds: 80, occupied: 62, revenue: '₹6.2L', occupancy: 78, status: 'normal' },
  { id: 'd3', name: 'Radiology', head: 'Dr. Arjun Patel', doctors: 6, patients: 215, beds: 10, occupied: 6, revenue: '₹4.3L', occupancy: 65, status: 'normal' },
  { id: 'd4', name: 'ICU', head: 'Dr. Nandita Rao', doctors: 7, patients: 28, beds: 20, occupied: 18, revenue: '₹9.5L', occupancy: 88, status: 'warning' },
  { id: 'd5', name: 'Oncology', head: 'Dr. Vikram Shah', doctors: 5, patients: 94, beds: 35, occupied: 26, revenue: '₹7.1L', occupancy: 74, status: 'normal' },
  { id: 'd6', name: 'Dietetics', head: 'Dr. Meena Iyer', doctors: 3, patients: 95, beds: 0, occupied: 0, revenue: '₹1.2L', occupancy: 0, status: 'normal' },
];

const statusStyle = (s: string) =>
  s === 'critical'
    ? 'bg-red-500/10 text-red-500 border-red-500/20'
    : s === 'warning'
    ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';

export default function ManagementDepartmentsPage() {
  const [departments, setDepartments] = useState<DepartmentItem[]>(DEFAULT_DEPARTMENTS);

  // Add Department Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [deptName, setDeptName] = useState('');
  const [deptHead, setDeptHead] = useState('');
  const [deptDoctors, setDeptDoctors] = useState('4');
  const [deptBeds, setDeptBeds] = useState('20');
  const [deptOccupied, setDeptOccupied] = useState('12');

  useEffect(() => {
    const saved = localStorage.getItem('cardioai_departments');
    if (saved) {
      try {
        setDepartments(JSON.parse(saved));
      } catch {}
    }
  }, []);

  const handleAddDepartment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptName || !deptHead) return;

    const bedsNum = parseInt(deptBeds, 10) || 0;
    const occNum = parseInt(deptOccupied, 10) || 0;
    const rate = bedsNum > 0 ? Math.round((occNum / bedsNum) * 100) : 0;
    const status: 'critical' | 'warning' | 'normal' = rate > 90 ? 'critical' : rate > 80 ? 'warning' : 'normal';

    const newDept: DepartmentItem = {
      id: `dept-${Date.now()}`,
      name: deptName,
      head: deptHead,
      doctors: parseInt(deptDoctors, 10) || 1,
      patients: occNum * 3,
      beds: bedsNum,
      occupied: occNum,
      revenue: `₹${(bedsNum * 0.2).toFixed(1)}L`,
      occupancy: rate,
      status,
    };

    const updated = [newDept, ...departments];
    setDepartments(updated);
    localStorage.setItem('cardioai_departments', JSON.stringify(updated));

    setShowAddModal(false);
    setDeptName('');
    setDeptHead('');
  };

  const occData = departments
    .filter((d) => d.beds > 0)
    .map((d) => ({ name: d.name.slice(0, 8), occupancy: d.occupancy }));

  return (
    <ManagementLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2 text-foreground">
              <Building2 className="h-6 w-6 text-primary" />
              Clinical Wards &amp; Departments
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Hospital ward capacity, bed occupancy telemetry, and department operations.
            </p>
          </div>

          <Button
            onClick={() => setShowAddModal(true)}
            className="rounded-full shadow-xs px-4 text-xs font-medium bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Department</span>
          </Button>
        </div>

        {/* Charts & Capacity Alerts */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="glass-card border-border/60">
            <CardHeader className="pb-2 border-b border-border/50">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Bed Occupancy Telemetry (%)
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={occData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => [`${v}%`, 'Occupancy']} />
                  <Bar dataKey="occupancy" fill="#0066FF" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/60">
            <CardHeader className="pb-2 border-b border-border/50">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-amber-500" />
                Capacity &amp; Bed Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-2.5">
              {departments
                .filter((d) => d.status !== 'normal')
                .map((d) => (
                  <div
                    key={d.id}
                    className={`flex items-center justify-between gap-3 p-3 rounded-xl border ${statusStyle(d.status)}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <div>
                        <div className="font-semibold text-xs sm:text-sm">{d.name}</div>
                        <div className="text-[11px] opacity-90">
                          {d.occupied} of {d.beds} beds occupied ({d.occupancy}%)
                        </div>
                      </div>
                    </div>
                    <Badge className={`text-[10px] border capitalize ${statusStyle(d.status)}`}>
                      {d.status}
                    </Badge>
                  </div>
                ))}
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs">
                <Check className="h-4 w-4 shrink-0" />
                <span>All other wards operating within nominal capacity limits</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Department List Cards */}
        <div className="space-y-3">
          {departments.map((dept) => (
            <Card key={dept.id} className="glass-card border-border/60">
              <CardContent className="p-5">
                <div className="flex items-center gap-5 flex-wrap">
                  <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-bold text-sm sm:text-base text-foreground">{dept.name}</span>
                      <Badge className={`text-[10px] border capitalize ${statusStyle(dept.status)}`}>
                        {dept.status}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">Head of Ward: {dept.head}</div>
                  </div>
                  <div className="flex gap-5 shrink-0 text-center text-xs">
                    <div>
                      <div className="font-bold text-foreground">{dept.doctors}</div>
                      <div className="text-[10px] text-muted-foreground">Physicians</div>
                    </div>
                    <div>
                      <div className="font-bold text-foreground">{dept.patients}</div>
                      <div className="text-[10px] text-muted-foreground">Patients</div>
                    </div>
                    <div>
                      <div className="font-bold text-foreground">{dept.beds > 0 ? `${dept.occupied}/${dept.beds}` : 'OPD'}</div>
                      <div className="text-[10px] text-muted-foreground">Beds</div>
                    </div>
                    <div>
                      <div className="font-bold text-emerald-600 dark:text-emerald-400">{dept.revenue}</div>
                      <div className="text-[10px] text-muted-foreground">Revenue</div>
                    </div>
                  </div>
                  {dept.beds > 0 && (
                    <div className="w-32 shrink-0">
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-muted-foreground">Occupancy</span>
                        <span className="font-semibold text-foreground">{dept.occupancy}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${dept.occupancy}%`,
                            background:
                              dept.occupancy > 85 ? '#E53935' : dept.occupancy > 70 ? '#FFB300' : '#00C853',
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Add Department Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-card border border-border/80 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border/60">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
                    <Plus className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-foreground">Add Clinical Ward</h3>
                    <span className="text-[11px] text-muted-foreground">Register new hospital department</span>
                  </div>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleAddDepartment} className="space-y-3.5">
                <div className="space-y-1">
                  <Label className="text-xs">Ward / Department Name</Label>
                  <Input
                    required
                    placeholder="Pediatric Cardiology"
                    value={deptName}
                    onChange={(e) => setDeptName(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Head of Department</Label>
                  <Input
                    required
                    placeholder="Dr. Ananya Sen"
                    value={deptHead}
                    onChange={(e) => setDeptHead(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Doctors</Label>
                    <Input
                      type="number"
                      value={deptDoctors}
                      onChange={(e) => setDeptDoctors(e.target.value)}
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Total Beds</Label>
                    <Input
                      type="number"
                      value={deptBeds}
                      onChange={(e) => setDeptBeds(e.target.value)}
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Occupied</Label>
                    <Input
                      type="number"
                      value={deptOccupied}
                      onChange={(e) => setDeptOccupied(e.target.value)}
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
                    className="rounded-xl text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    className="rounded-xl text-xs bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Create Department</span>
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
