'use client';

import { ManagementLayout } from '@/components/layout/management-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Stethoscope, Star, Users, Calendar, ChevronRight } from 'lucide-react';

const DOCTORS = [
  { name: 'Dr. Sarah Wilson', dept: 'Cardiology', exp: 12, patients: 142, rating: 4.9, status: 'available', specialization: 'Interventional Cardiology', today: 8 },
  { name: 'Dr. Rajesh Kumar', dept: 'General Medicine', exp: 8, patients: 210, rating: 4.7, status: 'in-consultation', specialization: 'Internal Medicine', today: 12 },
  { name: 'Dr. Meena Iyer', dept: 'Dietetics', exp: 6, patients: 95, rating: 4.8, status: 'available', specialization: 'Clinical Nutrition', today: 6 },
  { name: 'Dr. Arjun Patel', dept: 'Radiology', exp: 15, patients: 180, rating: 4.6, status: 'off-duty', specialization: 'Cardiac Imaging', today: 0 },
  { name: 'Dr. Nandita Rao', dept: 'ICU', exp: 10, patients: 28, rating: 4.9, status: 'available', specialization: 'Critical Care', today: 5 },
  { name: 'Dr. Vikram Shah', dept: 'Oncology', exp: 18, patients: 94, rating: 4.8, status: 'in-consultation', specialization: 'Cardiac Oncology', today: 7 },
];

const statusStyle = (s: string) => s === 'available' ? 'bg-green-500/10 text-green-500 border-green-500/20' : s === 'in-consultation' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' : 'bg-gray-500/10 text-gray-500 border-gray-500/20';

export default function ManagementDoctorsPage() {
  return (
    <ManagementLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><Stethoscope className="h-6 w-6 text-purple-500" />Doctors</h1>
            <p className="text-muted-foreground">Manage all {DOCTORS.length} registered physicians across departments</p>
          </div>
          <Button className="rounded-full shadow-md">Add Doctor</Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Doctors', value: '47', color: 'text-purple-500' },
            { label: 'Available Now', value: '28', color: 'text-green-500' },
            { label: 'In Consultation', value: '14', color: 'text-blue-500' },
            { label: 'Off Duty', value: '5', color: 'text-gray-500' },
          ].map((s, i) => (
            <Card key={i} className="glass-card border-border/50 text-center">
              <CardContent className="p-4">
                <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {DOCTORS.map((doc, i) => (
            <Card key={i} className="glass-card border-border/50 hover:-translate-y-0.5 hover:shadow-lg transition-all cursor-pointer">
              <CardContent className="p-5">
                <div className="flex items-start gap-3 mb-4">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 text-white font-bold flex items-center justify-center shrink-0 text-sm">
                    {doc.name.split(' ').filter(n => n !== 'Dr.').map(n => n[0]).join('')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm truncate">{doc.name}</div>
                    <div className="text-xs text-muted-foreground">{doc.specialization}</div>
                    <Badge className={`mt-1 text-xs border ${statusStyle(doc.status)}`}>{doc.status.replace('-', ' ')}</Badge>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center mb-4">
                  <div className="bg-muted/40 rounded-lg p-2">
                    <div className="font-bold text-sm">{doc.exp}y</div>
                    <div className="text-xs text-muted-foreground">Exp</div>
                  </div>
                  <div className="bg-muted/40 rounded-lg p-2">
                    <div className="font-bold text-sm">{doc.patients}</div>
                    <div className="text-xs text-muted-foreground">Patients</div>
                  </div>
                  <div className="bg-muted/40 rounded-lg p-2">
                    <div className="font-bold text-sm flex items-center justify-center gap-0.5"><Star className="h-3 w-3 fill-amber-500 text-amber-500" />{doc.rating}</div>
                    <div className="text-xs text-muted-foreground">Rating</div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Dept: <strong className="text-foreground">{doc.dept}</strong></span>
                  <span>Today: <strong className="text-foreground">{doc.today} appts</strong></span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </ManagementLayout>
  );
}
