'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Send, Bot, User, Database, Globe, Cpu, AlertTriangle,
  ExternalLink, Copy, Check, RotateCcw, Sparkles, ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface OkfSource {
  title: string;
  publisher: string;
  publicationDate?: string;
  lastUpdated?: string;
  url?: string;
  retrievedAt?: string;
  tier?: string;
  evidenceSnippet: string;
}

export interface OkfEntity {
  id: string;
  name: string;
  category: string;
  clinicalStandard?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  category?: string;
  categoryLabel?: string;
  entities?: OkfEntity[];
  sources?: OkfSource[];
  timestamp: string;
}

interface RagChatProps {
  initialGreeting: string;
  userType: 'patient' | 'doctor';
  suggestedPrompts: string[];
  clinicalReferences?: OkfSource[];
}

const CATEGORY_STYLES: Record<string, { bg: string; text: string; border: string; icon: React.ComponentType<{ className?: string }> }> = {
  static_ontology: {
    bg: 'bg-blue-500/10 dark:bg-blue-500/20',
    text: 'text-blue-600 dark:text-blue-400',
    border: 'border-blue-500/30',
    icon: Database,
  },
  realtime_search: {
    bg: 'bg-emerald-500/10 dark:bg-emerald-500/20',
    text: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-500/30',
    icon: Globe,
  },
  patient_ehr: {
    bg: 'bg-indigo-500/10 dark:bg-indigo-500/20',
    text: 'text-indigo-600 dark:text-indigo-400',
    border: 'border-indigo-500/30',
    icon: ShieldCheck,
  },
  model_benchmark: {
    bg: 'bg-purple-500/10 dark:bg-purple-500/20',
    text: 'text-purple-600 dark:text-purple-400',
    border: 'border-purple-500/30',
    icon: Cpu,
  },
  combined: {
    bg: 'bg-cyan-500/10 dark:bg-cyan-500/20',
    text: 'text-cyan-600 dark:text-cyan-400',
    border: 'border-cyan-500/30',
    icon: Sparkles,
  },
  unsupported_or_emergency: {
    bg: 'bg-destructive/15',
    text: 'text-destructive',
    border: 'border-destructive/40',
    icon: AlertTriangle,
  },
};

export function RagChat({ initialGreeting, userType, suggestedPrompts }: RagChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      role: 'assistant',
      content: initialGreeting,
      category: 'static_ontology',
      categoryLabel: 'Clinical Knowledge Core',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [activeSources, setActiveSources] = useState<OkfSource[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, streamingText]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClear = () => {
    setMessages([
      {
        id: `init-${Date.now()}`,
        role: 'assistant',
        content: initialGreeting,
        category: 'static_ontology',
        categoryLabel: 'Clinical Knowledge Core',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setActiveSources([]);
  };

  const handleSend = async (text: string) => {
    if (!text.trim() || isTyping) return;
    const userMsg = text.trim();
    const userMessageId = `u-${Date.now()}`;

    setMessages((prev) => [
      ...prev,
      {
        id: userMessageId,
        role: 'user',
        content: userMsg,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setInput('');
    setIsTyping(true);
    setStreamingText('');

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: userMsg,
          role: userType,
          conversationHistory: messages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok) {
        throw new Error('OKF Assistant service returned an error status.');
      }

      const data = await res.json();
      const sources: OkfSource[] = data.sources || [];
      const entities: OkfEntity[] = data.entities || [];
      setActiveSources(sources);

      // Progressive answer rendering
      const fullResponse = data.response || 'No clinical evidence retrieved.';
      const words = fullResponse.split(' ');
      let currentWordIndex = 0;

      const interval = setInterval(() => {
        currentWordIndex += 3;
        if (currentWordIndex >= words.length) {
          clearInterval(interval);
          setStreamingText('');
          setIsTyping(false);
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: 'assistant',
              content: fullResponse,
              category: data.category,
              categoryLabel: data.categoryLabel,
              entities,
              sources,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ]);
        } else {
          setStreamingText(words.slice(0, currentWordIndex).join(' '));
        }
      }, 35);
    } catch {
      setIsTyping(false);
      setStreamingText('');
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: 'The clinical knowledge retrieval engine is currently unavailable. Please verify network connectivity or try again in a moment.',
          category: 'unsupported_or_emergency',
          categoryLabel: 'Service Connectivity Notice',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-5 h-[calc(100vh-140px)]">
      {/* Main Chat Workstation */}
      <Card className="flex-1 flex flex-col bg-card border border-border/70 rounded-2xl shadow-sm overflow-hidden">
        {/* Header Bar */}
        <CardHeader className="border-b border-border/60 bg-muted/30 py-3 px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-xs">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-2">
                  <span>CardioAI Clinical Copilot</span>
                  <span className="text-[10px] font-medium bg-primary/10 text-primary px-2 py-0.5 rounded-full border border-primary/20">
                    OKF Knowledge System
                  </span>
                </CardTitle>
                <p className="text-[11px] text-muted-foreground">
                  Ontology-grounded reasoning, real-time medical retrieval &amp; EHR provenance
                </p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="h-7 text-xs text-muted-foreground hover:text-foreground rounded-lg gap-1.5"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </Button>
          </div>
        </CardHeader>

        {/* Scrollable Conversation Stream */}
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="space-y-4 max-w-4xl mx-auto">
            {messages.map((msg) => {
              const catStyle = msg.category ? (CATEGORY_STYLES[msg.category] || CATEGORY_STYLES.static_ontology) : CATEGORY_STYLES.static_ontology;
              const CatIcon = catStyle.icon;

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="h-7 w-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-1">
                      <Bot className="h-3.5 w-3.5" />
                    </div>
                  )}

                  <div className={`max-w-[85%] rounded-2xl p-4 ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-xs' : 'bg-muted/40 border border-border/80 rounded-bl-xs'}`}>
                    {/* Routing Classification & Entity Chips for Assistant */}
                    {msg.role === 'assistant' && msg.categoryLabel && (
                      <div className="mb-2.5 flex flex-wrap items-center gap-1.5 pb-2 border-b border-border/50">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md border ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}>
                          <CatIcon className="h-3 w-3" />
                          <span>{msg.categoryLabel}</span>
                        </span>

                        {msg.entities && msg.entities.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {msg.entities.map((ent) => (
                              <span
                                key={ent.id}
                                className="text-[10px] bg-background/80 px-1.5 py-0.5 rounded text-muted-foreground border border-border/60"
                                title={ent.clinicalStandard}
                              >
                                #{ent.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Message Body */}
                    <div className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-sans">
                      {msg.content}
                    </div>

                    {/* Message Footer Actions */}
                    {msg.role === 'assistant' && (
                      <div className="mt-3 pt-2 border-t border-border/50 flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>{msg.timestamp}</span>
                        <button
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="hover:text-foreground transition-colors flex items-center gap-1 p-1 rounded hover:bg-muted"
                          title="Copy response"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-500" />
                              <span className="text-emerald-500">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {msg.role === 'user' && (
                    <div className="h-7 w-7 rounded-lg bg-muted text-muted-foreground flex items-center justify-center shrink-0 mt-1 border border-border/70">
                      <User className="h-3.5 w-3.5" />
                    </div>
                  )}
                </motion.div>
              );
            })}

            {/* Active Streaming Indicator */}
            {isTyping && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                <div className="h-7 w-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="max-w-[85%] rounded-2xl rounded-bl-xs bg-muted/40 border border-border/80 p-4">
                  {streamingText ? (
                    <div className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
                      {streamingText}
                      <span className="inline-block w-1.5 h-3.5 bg-primary ml-1 animate-pulse align-middle" />
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="h-2 w-2 rounded-full bg-primary animate-ping" />
                      <span>Traversing clinical ontology and verifying authoritative sources...</span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        </ScrollArea>

        {/* Input Bar & Suggested Prompts */}
        <CardFooter className="p-3 border-t border-border/60 bg-muted/20 flex flex-col gap-2.5">
          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-1.5 w-full">
              {suggestedPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(prompt)}
                  className="text-[11px] bg-background hover:bg-primary/10 hover:text-primary transition-colors px-2.5 py-1 rounded-full border border-border/70 text-left shadow-2xs"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex w-full gap-2 items-center"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask guidelines, real-time trial updates, patient records, or AI model telemetry..."
              className="flex-1 rounded-xl bg-background border-border/80 text-xs sm:text-sm h-10 px-3.5"
              disabled={isTyping}
            />
            <Button
              type="submit"
              size="sm"
              disabled={!input.trim() || isTyping}
              className="h-10 px-4 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shrink-0 shadow-xs"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardFooter>
      </Card>

      {/* Right Column: Grounded Clinical Evidence & Citations */}
      <div className="w-full lg:w-80 shrink-0">
        <Card className="h-full bg-card border border-border/70 rounded-2xl shadow-sm flex flex-col overflow-hidden">
          <CardHeader className="border-b border-border/60 bg-muted/30 py-3 px-4">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5 text-primary" />
                <span>Evidence &amp; Provenance</span>
              </span>
              <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground font-mono">
                {activeSources.length} sources
              </span>
            </CardTitle>
          </CardHeader>

          <ScrollArea className="flex-1 p-3">
            {activeSources.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground space-y-2.5">
                <div className="h-10 w-10 rounded-full bg-muted/60 flex items-center justify-center">
                  <Database className="h-5 w-5 text-muted-foreground/60" />
                </div>
                <span className="text-xs font-medium text-foreground">No active query fragments</span>
                <p className="text-[11px] leading-relaxed">
                  When you submit a clinical query, resolved ontology items, official guidelines, EHR data, and external research citations will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeSources.map((src, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="p-3 rounded-xl bg-muted/30 border border-border/70 hover:border-primary/40 transition-colors text-xs space-y-1.5 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <span className="font-semibold text-foreground text-xs leading-snug">
                        {src.title}
                      </span>
                      {src.url && (
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:text-primary/80 shrink-0 p-0.5"
                          title="View primary publication"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1 text-[10px] text-muted-foreground">
                      <span className="bg-background px-1.5 py-0.5 rounded border border-border/60 font-medium">
                        {src.publisher}
                      </span>
                      {src.publicationDate && (
                        <span>• {src.publicationDate}</span>
                      )}
                    </div>

                    <p className="text-[11px] text-muted-foreground/90 leading-relaxed italic border-l-2 border-primary/40 pl-2">
                      &ldquo;{src.evidenceSnippet}&rdquo;
                    </p>
                  </motion.div>
                ))}
              </div>
            )}
          </ScrollArea>
        </Card>
      </div>
    </div>
  );
}
