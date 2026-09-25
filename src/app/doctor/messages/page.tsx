'use client';

import React from 'react';
import { DoctorLayout } from '@/components/layout/doctor-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageSquare, Send, Search } from 'lucide-react';

const THREADS = [
  { id: 'm1', from: 'John Doe', avatar: 'JD', role: 'Patient', last: 'Thank you Doctor. I will follow the diet plan you suggested.', time: '10 min', unread: 2, risk: 'high' as const },
  { id: 'm2', from: 'Dr. Rajesh Kumar', avatar: 'RK', role: 'Doctor', last: 'Can you refer Emily Davis to me for a second opinion?', time: '1h', unread: 1, risk: null },
  { id: 'm3', from: 'Emily Davis', avatar: 'ED', role: 'Patient', last: 'My chest pain has worsened since yesterday evening.', time: '2h', unread: 3, risk: 'high' as const },
  { id: 'm4', from: 'Hospital Admin', avatar: 'HA', role: 'Admin', last: 'Your schedule for August has been updated.', time: '1d', unread: 0, risk: null },
  { id: 'm5', from: 'Priya Kumar', avatar: 'PK', role: 'Patient', last: 'Do I need to fast before the blood test on Thursday?', time: '2d', unread: 0, risk: 'low' as const },
];

const CONV = [
  { sender: 'John Doe', text: 'Doctor, I have been feeling some shortness of breath after climbing stairs.', time: '9:00 AM', mine: false },
  { sender: 'You', text: 'Thank you for letting me know, John. This could be related to your elevated risk score. Please avoid strenuous activity and come in for a checkup on Monday.', time: '9:15 AM', mine: true },
  { sender: 'John Doe', text: 'Should I take any additional medication in the meantime?', time: '9:20 AM', mine: false },
  { sender: 'You', text: 'No, do not change your medication without seeing me. If the shortness of breath becomes severe or you feel chest pain, go to the emergency room immediately.', time: '9:25 AM', mine: true },
  { sender: 'John Doe', text: 'Thank you Doctor. I will follow the diet plan you suggested.', time: '9:40 AM', mine: false },
];

export default function DoctorMessagesPage() {
  const [selected, setSelected] = React.useState('m1');
  const [msg, setMsg] = React.useState('');
  const selectedThread = THREADS.find(t => t.id === selected);

  return (
    <DoctorLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-4">
          <h1 className="text-2xl font-bold flex items-center gap-2"><MessageSquare className="h-6 w-6 text-blue-500" />Messages</h1>
          <p className="text-muted-foreground">Secure communication with patients and colleagues</p>
        </div>
        <div className="grid lg:grid-cols-3 gap-0 rounded-2xl overflow-hidden border border-border/50 bg-card shadow-xl" style={{ minHeight: '600px' }}>
          {/* Thread List */}
          <div className="border-r border-border/50">
            <div className="p-3 border-b border-border/50">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search messages..." className="pl-9 bg-background/50 h-9 text-sm" />
              </div>
            </div>
            <div className="overflow-y-auto">
              {THREADS.map(t => (
                <button key={t.id} onClick={() => setSelected(t.id)} className={`w-full text-left p-4 border-b border-border/30 transition-colors hover:bg-muted/50 ${selected === t.id ? 'bg-blue-500/10' : ''}`}>
                  <div className="flex items-start gap-3">
                    <div className="relative shrink-0">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-white font-bold text-sm flex items-center justify-center">{t.avatar}</div>
                      {t.unread > 0 && <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-white text-xs flex items-center justify-center">{t.unread}</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="font-semibold text-sm truncate">{t.from}</span>
                        <span className="text-xs text-muted-foreground shrink-0 ml-2">{t.time}</span>
                      </div>
                      <div className="text-xs text-muted-foreground mb-1">{t.role}</div>
                      <div className={`text-xs truncate ${t.unread > 0 ? 'font-medium text-foreground' : 'text-muted-foreground'}`}>{t.last}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Chat Window */}
          <div className="lg:col-span-2 flex flex-col">
            {selectedThread && (
              <>
                <div className="p-4 border-b border-border/50 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-white font-bold text-sm flex items-center justify-center shrink-0">{selectedThread.avatar}</div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm">{selectedThread.from}</div>
                    <div className="text-xs text-muted-foreground">{selectedThread.role}</div>
                  </div>
                  {selectedThread.risk && <Badge className={`text-xs ${selectedThread.risk === 'high' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-green-500/10 text-green-500 border-green-500/20'}`}>{selectedThread.risk} risk patient</Badge>}
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ maxHeight: '420px' }}>
                  {CONV.map((c, i) => (
                    <div key={i} className={`flex ${c.mine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${c.mine ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-muted text-foreground rounded-tl-sm'}`}>
                        <p>{c.text}</p>
                        <div className={`text-xs mt-1 ${c.mine ? 'text-primary-foreground/70 text-right' : 'text-muted-foreground'}`}>{c.time}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 border-t border-border/50">
                  <div className="flex gap-2">
                    <Input placeholder="Type a message..." value={msg} onChange={e => setMsg(e.target.value)} className="flex-1 bg-background/50" onKeyDown={e => { if (e.key === 'Enter') setMsg(''); }} />
                    <Button size="icon" className="rounded-xl h-10 w-10 shrink-0" onClick={() => setMsg('')}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </DoctorLayout>
  );
}
