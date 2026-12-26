'use client';

import React, { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layout/admin-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Users,
  Search,
  Shield,
  User as UserIcon,
  Stethoscope,
  Building2,
  RefreshCw,
  Plus,
  X,
  Mail,
} from 'lucide-react';

interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: 'patient' | 'doctor' | 'management' | 'admin';
  phone?: string;
  isActive: boolean;
  createdAt: string;
  administration?: { id: string; name: string; code: string } | null;
  specialization?: string | null;
  patientStatus?: string | null;
  predictionsCount: number;
}

const roleIcon = (r: string) => {
  switch (r) {
    case 'admin': return Shield;
    case 'doctor': return Stethoscope;
    case 'management': return Building2;
    default: return UserIcon;
  }
};

const roleBadge = (r: string) => {
  switch (r) {
    case 'admin': return 'bg-red-500/10 text-red-500 border-red-500/20';
    case 'doctor': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    case 'management': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
    default: return 'bg-green-500/10 text-green-500 border-green-500/20';
  }
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [administrations, setAdministrations] = useState<{ id: string; name: string; code: string }[]>([]);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'doctor' as 'patient' | 'doctor' | 'management' | 'admin',
    phone: '',
    specialization: 'Cardiology',
    administrationId: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = React.useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/users?role=${roleFilter}&search=${encodeURIComponent(search)}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    const controller=new AbortController();
    async function loadOptions() {
    try {
      const res = await fetch('/api/admin/administrations',{signal:controller.signal});
      if (res.ok) {
        const data = await res.json();
        setAdministrations(data.administrations || []);
        if (data.administrations?.length > 0) {
          setFormData((p) => ({ ...p, administrationId: p.administrationId || data.administrations[0].id }));
        }
      }
    } catch (err) {
      if(controller.signal.aborted)return;
      console.error('Failed to load administrations:', err);
    }
  };

    void loadOptions();
    return ()=>controller.abort();
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchUsers, 300);
    return () => clearTimeout(t);
  }, [fetchUsers]);

  const handleCreateUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get('password');
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({...formData,password}),
      });
      if (res.ok) {
        setIsInviteOpen(false);
        setFormData({
          name: '',
          email: '',
          role: 'doctor',
          phone: '',
          specialization: 'Cardiology',
          administrationId: administrations[0]?.id || '',
        });
        fetchUsers();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to create user');
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Unable to create user. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const patientCount = users.filter((u) => u.role === 'patient').length;
  const doctorCount = users.filter((u) => u.role === 'doctor').length;
  const mgmtCount = users.filter((u) => u.role === 'management').length;
  const adminCount = users.filter((u) => u.role === 'admin').length;

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Users className="h-6 w-6 text-blue-500" /> All System Users & Administration
            </h1>
            <p className="text-muted-foreground text-sm">
              Manage accounts, roles, and administrative hospital assignments
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={fetchUsers} disabled={loading} className="gap-2">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </Button>
            <Button size="sm" onClick={() => setIsInviteOpen(true)} className="rounded-full shadow-md gap-2">
              <Plus className="h-4 w-4" /> Add User
            </Button>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Patients', value: patientCount, color: 'text-green-500' },
            { label: 'Physicians', value: doctorCount, color: 'text-blue-500' },
            { label: 'Management', value: mgmtCount, color: 'text-purple-500' },
            { label: 'Administrators', value: adminCount, color: 'text-red-500' },
          ].map((s, i) => (
            <Card key={i} className="glass-card border-border/50 text-center">
              <CardContent className="p-4">
                <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-48 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or email..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {['all', 'patient', 'doctor', 'management', 'admin'].map((f) => (
            <button
              key={f}
              onClick={() => setRoleFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all capitalize ${
                roleFilter === f
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card border-border text-muted-foreground hover:border-primary/50'
              }`}
            >
              {f}
            </button>
          ))}
          <Badge variant="outline" className="ml-auto">
            {users.length} registered
          </Badge>
        </div>

        {/* User Table */}
        <Card className="glass-card border-border/50 overflow-hidden">
          <CardContent className="p-0 overflow-x-auto">
            {loading ? (
              <div className="py-16 text-center text-muted-foreground flex flex-col items-center justify-center gap-2">
                <RefreshCw className="h-6 w-6 animate-spin text-primary" />
                <p className="text-sm">Loading user directory...</p>
              </div>
            ) : users.length === 0 ? (
              <div className="py-16 text-center text-muted-foreground">No accounts found.</div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/50 bg-muted/20 text-muted-foreground text-xs uppercase font-medium">
                    <th className="p-4 text-left">User</th>
                    <th className="p-4 text-left">Email & Contact</th>
                    <th className="p-4 text-left">Role</th>
                    <th className="p-4 text-left">Administration Unit</th>
                    <th className="p-4 text-left">Predictions</th>
                    <th className="p-4 text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/30">
                  {users.map((u) => {
                    const RoleIcon = roleIcon(u.role);
                    return (
                      <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-2.5">
                            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary/70 to-primary text-primary-foreground text-xs font-bold flex items-center justify-center shrink-0">
                              {u.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                            </div>
                            <div>
                              <div className="font-medium">{u.name}</div>
                              {u.specialization && (
                                <div className="text-[11px] text-muted-foreground">{u.specialization}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-xs text-muted-foreground">
                          <div>{u.email}</div>
                          {u.phone && <div>{u.phone}</div>}
                        </td>
                        <td className="p-4">
                          <Badge className={`text-xs border flex items-center gap-1 w-fit capitalize ${roleBadge(u.role)}`}>
                            <RoleIcon className="h-3 w-3" />
                            {u.role}
                          </Badge>
                        </td>
                        <td className="p-4 text-xs">
                          {u.administration ? (
                            <span className="font-medium text-foreground">{u.administration.name}</span>
                          ) : (
                            <span className="text-muted-foreground">Global Administration</span>
                          )}
                        </td>
                        <td className="p-4 text-xs font-semibold">{u.predictionsCount} records</td>
                        <td className="p-4">
                          <Badge className={`text-xs border ${u.isActive ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
                            {u.isActive ? 'Active' : 'Disabled'}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>

        {/* Add User Modal */}
        {isInviteOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <Card className="glass-card border-border max-w-lg w-full shadow-2xl">
              <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-border/50">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Mail className="h-5 w-5 text-primary" /> Create Account
                </CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setIsInviteOpen(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={handleCreateUser} className="space-y-4">
                  <label className="block text-xs font-semibold">
                    Initial password
                    <input className="mt-1 w-full rounded-lg border bg-background p-2" type="password"
                      name="password" required minLength={12} maxLength={72} autoComplete="new-password"
                      placeholder="At least 12 characters" />
                  </label>
                  <div>
                    <label className="text-xs font-semibold mb-1 block">Full Name *</label>
                    <Input
                      required
                      placeholder="e.g. Dr. Alex Mercer"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold mb-1 block">Email *</label>
                    <Input
                      type="email"
                      required
                      placeholder="user@hospital.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold mb-1 block">Role *</label>
                      <select
                        className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:outline-none"
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value as SystemUser['role'] })}
                      >
                        <option value="doctor">Doctor / Physician</option>
                        <option value="patient">Patient</option>
                        <option value="management">Hospital Management</option>
                        <option value="admin">System Admin</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold mb-1 block">Administration</label>
                      <select
                        className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:outline-none"
                        value={formData.administrationId}
                        onChange={(e) => setFormData({ ...formData, administrationId: e.target.value })}
                      >
                        <option value="">Central Administration</option>
                        {administrations.map((adm) => (
                          <option key={adm.id} value={adm.id}>
                            {adm.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {formData.role === 'doctor' && (
                    <div>
                      <label className="text-xs font-semibold mb-1 block">Specialization</label>
                      <Input
                        placeholder="e.g. Interventional Cardiology"
                        value={formData.specialization}
                        onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                      />
                    </div>
                  )}

                  <div className="flex justify-end gap-3 pt-3 border-t border-border/50">
                    <Button type="button" variant="outline" onClick={() => setIsInviteOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={submitting}>
                      {submitting ? 'Creating...' : 'Create Account'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
