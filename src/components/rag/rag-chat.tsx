'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Bot, User, Database, FileText, ChevronRight, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type Message = {
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
};

type RagChatProps = {
  initialGreeting: string;
  userType: 'patient' | 'doctor';
  suggestedPrompts: string[];
  mockContexts: { title: string; type: 'guideline' | 'ehr' | 'dataset'; snippet: string }[];
};

export function RagChat({ initialGreeting, userType, suggestedPrompts, mockContexts }: RagChatProps) {
  const [messages, setMessages] = React.useState<Message[]>([{ role: 'assistant', content: initialGreeting }]);
  const [input, setInput] = React.useState('');
  const [isTyping, setIsTyping] = React.useState(false);
  const [showContext, setShowContext] = React.useState(true);
  const [activeSources, setActiveSources] = React.useState<typeof mockContexts>([]);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = (text: string) => {
    if (!text.trim()) return;
    const userMsg = text;
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setIsTyping(true);

    // Simulate RAG pipeline (Prototype simulation)
    setTimeout(() => {
      // 1. Retrieval Phase — clone array before sorting (C6)
      const retrieved = [...mockContexts].sort(() => 0.5 - Math.random()).slice(0, 2);
      setActiveSources(retrieved);
      
      setTimeout(() => {
        // 2. Generation Phase
        const response = `[Simulated RAG Response] Based on the retrieved clinical context, here is information regarding "${userMsg.slice(0, 30)}...": Clinical protocols emphasize early screening and guideline-directed medical therapy. Note: This assistant is currently running in demonstration/prototype mode; consult a licensed physician for clinical decisions.`;
        
        setMessages(prev => [...prev, { role: 'assistant', content: response, sources: retrieved.map(r => r.title) }]);
        setIsTyping(false);
      }, 1500);
    }, 1000);
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 h-[calc(100vh-140px)]">
      {/* Main Chat Area */}
      <Card className="flex-1 flex flex-col glass-card border-border/50 shadow-lg overflow-hidden">
        <CardHeader className="border-b border-border/50 bg-card/50 py-3">
          <CardTitle className="text-base flex items-center justify-between flex-wrap gap-2">
            <span className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-primary" /> AI {userType === 'doctor' ? 'Clinical' : 'Health'} Assistant
              <span className="text-[11px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded-full font-normal">Demo Prototype</span>
            </span>
            <Button variant="ghost" size="sm" onClick={() => setShowContext(!showContext)} className="md:hidden text-xs">Toggle Context</Button>
          </CardTitle>
        </CardHeader>
        
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="space-y-4">
            {messages.map((msg, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1"><Bot className="h-4 w-4 text-primary" /></div>}
                
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted/50 border border-border/50'}`}>
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                  
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 pt-2 border-t border-border/50 flex flex-wrap gap-1.5">
                      <span className="text-[10px] text-muted-foreground uppercase font-semibold mr-1">Sources:</span>
                      {msg.sources.map((s, idx) => (
                        <span key={idx} className="text-[10px] bg-background px-2 py-0.5 rounded-full border text-muted-foreground">{s}</span>
                      ))}
                    </div>
                  )}
                </div>
                
                {msg.role === 'user' && <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0 mt-1"><User className="h-4 w-4 text-blue-500" /></div>}
              </motion.div>
            ))}
            
            {isTyping && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0"><Bot className="h-4 w-4 text-primary" /></div>
                <div className="bg-muted/50 border border-border/50 rounded-2xl px-4 py-3 flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  <span className="text-xs text-muted-foreground">Searching knowledge base & generating response...</span>
                </div>
              </motion.div>
            )}
          </div>
        </ScrollArea>
        
        <CardFooter className="p-3 border-t border-border/50 bg-card/50 flex flex-col gap-3">
          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 w-full">
              {suggestedPrompts.map((p, i) => (
                <button key={i} onClick={() => handleSend(p)} className="text-xs bg-muted hover:bg-primary/10 hover:text-primary transition-colors px-3 py-1.5 rounded-full border border-border/50 text-left">
                  {p}
                </button>
              ))}
            </div>
          )}
          <form onSubmit={e => { e.preventDefault(); handleSend(input); }} className="flex w-full gap-2">
            <Input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask about symptoms, reports, or guidelines..." className="flex-1 rounded-full bg-background" disabled={isTyping} />
            <Button type="submit" size="icon" disabled={!input.trim() || isTyping} className="rounded-full shrink-0"><Send className="h-4 w-4" /></Button>
          </form>
        </CardFooter>
      </Card>

      {/* RAG Context Sidebar */}
      <AnimatePresence>
        {showContext && (
          <motion.div initial={{ width: 0, opacity: 0 }} animate={{ width: 320, opacity: 1 }} exit={{ width: 0, opacity: 0 }} className="hidden md:block shrink-0">
            <Card className="h-full glass-card border-border/50 shadow-lg flex flex-col">
              <CardHeader className="border-b border-border/50 bg-primary/5 py-3">
                <CardTitle className="text-sm flex items-center gap-2"><Database className="h-4 w-4 text-primary" /> Retrieved Context</CardTitle>
              </CardHeader>
              <ScrollArea className="flex-1 p-4">
                {activeSources.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 opacity-50 space-y-3">
                    <Database className="h-8 w-8" />
                    <p className="text-xs">Context will appear here when the AI retrieves documents to answer your query.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Active Memory Fragments</p>
                    {activeSources.map((ctx, i) => (
                      <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="p-3 rounded-xl bg-card border border-border shadow-sm text-sm">
                        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-border/50">
                          {ctx.type === 'guideline' ? <FileText className="h-3.5 w-3.5 text-blue-500" /> : <User className="h-3.5 w-3.5 text-purple-500" />}
                          <span className="font-semibold text-xs truncate">{ctx.title}</span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">&ldquo;... {ctx.snippet} ...&rdquo;</p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
