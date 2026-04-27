/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  Terminal, 
  Sparkles, 
  Settings, 
  Activity, 
  CheckCircle2, 
  Download, 
  Layers, 
  Cpu, 
  ChevronRight,
  RefreshCw,
  Zap,
  Trash2,
  Plus,
  StopCircle,
  Hash,
  Info,
  ExternalLink,
  ChevronDown,
  Database,
  Scissors,
  FileType,
  Layout,
  BarChart3,
  TrendingUp,
  Clock,
  Timer,
  AlertTriangle,
  History,
  LayoutDashboard,
  Target
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { cn } from './lib/utils';
import { 
  INITIAL_TEMPLATE, 
  DEFAULT_ENTITIES,
  TABS,
  AI_MAGICS,
  DEFAULT_SKILL 
} from './constants';
import { 
  type SystemLog, 
  type AppState, 
  type ModelOption, 
  type OutputLanguage, 
  type VisualEffect,
  type MedicalEntity
} from './types';
import { GeminiService } from './services/geminiService';

const gemini = new GeminiService();

export default function App() {
  const [state, setState] = useState<AppState>({
    activeTab: 'ingestion',
    docText: '',
    jsonData: DEFAULT_ENTITIES,
    templateText: INITIAL_TEMPLATE,
    skillText: DEFAULT_SKILL,
    fileName: 'Neurophet_SCALE_PET_2.1.pdf',
    fileSize: '3.4MB',
    trimRange: '1-45, 89-112',
    pdfPages: 112,
    logs: [
      { id: '1', message: 'System Ready', timestamp: new Date().toLocaleTimeString(), type: 'success' },
    ],
    markdownContent: '',
    stats: {
      dscAccuracy: 0.84,
      iccStability: 0.98,
      entityMatch: '20/20'
    },
    currentPrompt: 'Focus on clinical performance data for Asian populations and expand Table 5 on regulatory deficiencies.',
    extractionPrompt: 'Identify every specific clinical performance metric, software version, hardware specification, and regulatory citation mentioned in the text.',
    selectedModel: 'gemini-3-flash-preview',
    outputLanguage: 'Traditional Chinese',
    selectedEffect: 'Neural Glow',
    uiTheme: 'light',
    uiLanguage: 'Traditional Chinese',
    jsonPasteText: '',
    lastUploadedFile: null,
    chartData: [
      { time: 'T-5', accuracy: 0.82, stability: 0.95 },
      { time: 'T-4', accuracy: 0.83, stability: 0.96 },
      { time: 'T-3', accuracy: 0.81, stability: 0.94 },
      { time: 'T-2', accuracy: 0.84, stability: 0.97 },
      { time: 'T-1', accuracy: 0.84, stability: 0.98 },
    ]
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [isIngesting, setIsIngesting] = useState(false);
  const [isEditingReport, setIsEditingReport] = useState(false);
  const [showEffect, setShowEffect] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  const [lastMetricUpdateTime, setLastMetricUpdateTime] = useState(Date.now());
  const [pulseMetric, setPulseMetric] = useState<string | null>(null);

  const addLog = (message: string, type: SystemLog['type'] = 'info') => {
    setState(prev => ({
      ...prev,
      logs: [...prev.logs, {
        id: Math.random().toString(36).substr(2, 9),
        message,
        timestamp: new Date().toLocaleTimeString(),
        type
      }].slice(-50)
    }));
  };

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.logs]);

  const handleGenerate = async () => {
    if (isProcessing) return;
    
    setIsProcessing(true);
    abortControllerRef.current = new AbortController();
    
    addLog(`Initiating COMPREHENSIVE report synthesis (Target: 3000-4000 words)...`, 'ai');
    addLog(`Step 1 (Source) & Step 3 (Dataset) integrated.`, 'info');
    addLog(`Model: ${state.selectedModel} | Language: ${state.outputLanguage}`, 'info');
    
    // Feature 1: Real-time metric simulation during processing
    const metricInterval = setInterval(() => {
      setState(prev => {
        const last = prev.chartData[prev.chartData.length - 1];
        const nextAccuracy = Math.min(0.99, Math.max(0.75, last.accuracy + (Math.random() - 0.5) * 0.05));
        const nextStability = Math.min(0.99, Math.max(0.85, last.stability + (Math.random() - 0.5) * 0.02));
        
        // Detect significant change for Feature 1 animation
        if (Math.abs(nextAccuracy - last.accuracy) > 0.03) {
          setPulseMetric('accuracy');
          setTimeout(() => setPulseMetric(null), 1000);
        }

        return {
          ...prev,
          stats: {
            ...prev.stats,
            dscAccuracy: nextAccuracy,
            iccStability: nextStability
          },
          chartData: [...prev.chartData.slice(-14), {
            time: new Date().toLocaleTimeString().split(' ')[0],
            accuracy: nextAccuracy,
            stability: nextStability
          }]
        };
      });
      setLastMetricUpdateTime(Date.now());
    }, 2000);

    try {
      const content = await gemini.generateSummary(
        state.docText || "Neurophet SCALE PET SaMD ...",
        state.jsonData,
        state.templateText,
        state.skillText,
        state.selectedModel,
        state.outputLanguage,
        state.currentPrompt,
        abortControllerRef.current.signal
      );
      
      setState(prev => ({ 
        ...prev, 
        markdownContent: content || '',
        activeTab: 'report'
      }));
      
      addLog('Report synthesis complete.', 'success');
      setShowEffect(true);
      setTimeout(() => setShowEffect(false), 3000);
    } catch (err: any) {
      if (err.message === 'LLM Generation Interrupted') {
        addLog('Process stopped by user.', 'warning');
      } else {
        addLog('Generation failed: ' + (err.message || 'Unknown error'), 'error');
      }
    } finally {
      clearInterval(metricInterval);
      setIsProcessing(false);
      abortControllerRef.current = null;
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  const handleEntityChange = (index: number, field: keyof MedicalEntity, value: string) => {
    const newData = [...state.jsonData];
    newData[index] = { ...newData[index], [field]: value };
    setState(prev => ({ ...prev, jsonData: newData }));
  };

  const addEntity = () => {
    setState(prev => ({
      ...prev,
      jsonData: [...prev.jsonData, { name: '', value: '', context: '' }]
    }));
  };

  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    if (!state.docText || isAnalyzing) return;
    
    setIsAnalyzing(true);
    addLog(`AI analyzing source document for EXACTLY 50 technical parameters...`, 'ai');
    
    try {
      const entities = await gemini.extractEntities(
        state.docText, 
        state.selectedModel,
        state.extractionPrompt
      );
      
      if (entities && entities.length > 0) {
        setState(prev => ({
          ...prev,
          jsonData: entities,
          stats: {
            ...prev.stats,
            entityMatch: `${entities.length}/50`
          }
        }));
        addLog(`Extraction complete: ${entities.length} parameters identified and synced to Step 4.`, 'success');
      } else {
        addLog(`Analysis complete, but no specific parameters were structured.`, 'warning');
      }
    } catch (err) {
      addLog(`AI Analysis failed. Falling back to default schema.`, 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'doc' | 'json') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === 'doc' && file.type === 'application/pdf') {
      setIsIngesting(true);
      addLog(`Processing PDF via Server (English/Traditional Chinese)...`, 'info');
      const formData = new FormData();
      formData.append('file', file);
      
      try {
        const response = await fetch('/api/ingest-pdf', {
          method: 'POST',
          body: formData
        });
        const data = await response.json();
        if (data.text) {
          setState(prev => ({ 
            ...prev, 
            docText: data.text, 
            fileName: file.name, 
            fileSize: (file.size / 1024 / 1024).toFixed(1) + 'MB',
            pdfPages: data.numpages || prev.pdfPages,
            lastUploadedFile: file
          }));
          addLog(`PDF Ingested: ${file.name} (${data.numpages} pages)`, 'success');
        }
      } catch (err) {
        addLog('PDF Ingestion failed. Check backend connection.', 'error');
      } finally {
        setIsIngesting(false);
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (type === 'doc') {
        setState(prev => ({ ...prev, docText: content, fileName: file.name, fileSize: (file.size / 1024 / 1024).toFixed(1) + 'MB', lastUploadedFile: file }));
        addLog(`Document uploaded: ${file.name}`, 'success');
      } else {
        try {
          const parsed = JSON.parse(content);
          setState(prev => ({ ...prev, jsonData: Array.isArray(parsed) ? parsed : Object.entries(parsed).map(([k, v]) => ({ name: k, value: String(v), context: '' })) }));
          addLog(`JSON Dataset uploaded: ${file.name}`, 'success');
        } catch (err) {
          addLog('Failed to parse JSON file', 'error');
        }
      }
    };
    if (file.type === 'application/json' || file.name.endsWith('.json') || file.type.startsWith('text/')) {
      reader.readAsText(file);
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const removeEntity = (index: number) => {
    setState(prev => ({
      ...prev,
      jsonData: prev.jsonData.filter((_, i) => i !== index)
    }));
  };

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(state.jsonData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'medical_dataset.json';
    link.click();
    addLog('JSON Dataset downloaded.', 'success');
  };

  const downloadReport = () => {
    if (!state.markdownContent) return;
    const blob = new Blob([state.markdownContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Regulatory_Report_${state.fileName?.replace('.pdf', '') || 'final'}.md`;
    link.click();
    addLog('Markdown Report downloaded.', 'success');
  };

  const MetricCard = ({ label, value, subValue, icon: Icon, color, isPulsing }: any) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ 
        opacity: 1, 
        y: 0,
        boxShadow: isPulsing ? "0 0 40px -10px currentColor" : "none",
        scale: isPulsing ? 1.02 : 1
      }}
      className={cn(
        "p-6 rounded-3xl border flex flex-col justify-between h-full group relative overflow-hidden transition-all duration-300",
        state.uiTheme === 'dark' ? "bg-slate-900 border-slate-800 shadow-xl shadow-black/20" : "bg-white border-slate-200 shadow-lg shadow-slate-100",
        isPulsing && color
      )}
    >
      <div className={cn("absolute top-0 right-0 p-8 opacity-5 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12", color)}>
        <Icon className="w-24 h-24" />
      </div>
      <div>
        <div className="flex items-center space-x-2 text-slate-400 mb-4">
          <Icon className={cn("w-4 h-4", color)} />
          <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
        </div>
        <div className="flex items-baseline space-x-2">
          <motion.span 
            key={value}
            initial={{ scale: 0.8, filter: "blur(4px)" }}
            animate={{ scale: 1, filter: "blur(0px)" }}
            className={cn("text-4xl font-black tracking-tight", state.uiTheme === 'dark' ? "text-white" : "text-slate-900")}
          >
            {value}
          </motion.span>
          <span className="text-sm font-bold text-slate-400">{subValue}</span>
        </div>
      </div>
      <div className="mt-8 flex items-center justify-between">
        <div className="flex -space-x-2">
          {[...Array(3)].map((_, i) => (
            <motion.div 
              key={i} 
              animate={isPulsing ? { scale: [1, 1.2, 1] } : {}}
              transition={{ delay: i * 0.1 }}
              className={cn("w-6 h-6 rounded-full border-2", state.uiTheme === 'dark' ? "border-slate-900 bg-slate-800" : "border-white bg-slate-100")} 
            />
          ))}
        </div>
        <div className={cn("px-3 py-1 rounded-full text-[10px] font-bold uppercase flex items-center space-x-2", color, "bg-opacity-10")}>
          <div className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
          <span>Live Signal</span>
        </div>
      </div>
      {isPulsing && (
        <motion.div 
          layoutId="pulse-ring"
          className="absolute inset-0 border-2 border-current rounded-3xl opacity-20"
          animate={{ scale: [1, 1.1], opacity: [0.2, 0] }}
        />
      )}
    </motion.div>
  );

  const DashboardView = () => {
    const pieData = [
      { name: 'Accuracy', value: state.stats.dscAccuracy * 100, fill: '#6366f1' },
      { name: 'Remaining', value: (1 - state.stats.dscAccuracy) * 100, fill: '#e2e8f0' },
    ];

    const logDensity = state.logs.reduce((acc: any, log) => {
      const type = log.type;
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});

    const barData = Object.entries(logDensity).map(([name, value]) => ({ name, value }));

    return (
      <div className="flex-1 p-8 overflow-y-auto space-y-8 animate-in fade-in duration-500">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-indigo-600 rounded-2xl text-white shadow-lg shadow-indigo-500/30">
              <LayoutDashboard className="w-8 h-8" />
            </div>
            <div>
              <h2 className={cn("text-2xl font-black tracking-tight", state.uiTheme === 'dark' ? "text-white" : "text-slate-900")}>AI Performance Command</h2>
              <p className="text-sm text-slate-500 font-medium">Real-time telemetry and system analytics</p>
            </div>
          </div>
          <div className="flex space-x-3">
            <div className={cn("px-4 py-2 rounded-xl border flex items-center space-x-3", state.uiTheme === 'dark' ? "bg-slate-900 border-slate-700" : "bg-white border-slate-200")}>
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold text-slate-500">ENGINE ACTIVE</span>
            </div>
            <div className={cn("px-4 py-2 rounded-xl border flex items-center space-x-3", state.uiTheme === 'dark' ? "bg-slate-900 border-slate-700" : "bg-white border-slate-200")}>
              <Clock className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-bold text-slate-500">{new Date().toLocaleTimeString()}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-6">
          <MetricCard 
            label="DSC Accuracy Index" 
            value={(state.stats.dscAccuracy * 100).toFixed(1)} 
            subValue="%" 
            icon={Target} 
            color="text-indigo-400"
            isPulsing={pulseMetric === 'accuracy'}
          />
          <MetricCard 
            label="ICC Stability Score" 
            value={state.stats.iccStability.toFixed(2)} 
            subValue="Index" 
            icon={Activity} 
            color="text-emerald-400"
            isPulsing={pulseMetric === 'stability'}
          />
          <MetricCard 
            label="Entity Match Rate" 
            value={state.stats.entityMatch} 
            subValue="Units" 
            icon={Database} 
            color="text-amber-400" 
          />
          <MetricCard 
            label="Page Throughput" 
            value={state.pdfPages} 
            subValue="Nodes" 
            icon={Layers} 
            color="text-rose-400" 
          />
        </div>

        <div className="grid grid-cols-3 gap-8">
          <div className={cn(
            "col-span-2 p-8 rounded-[40px] border relative overflow-hidden transition-all duration-500",
            state.uiTheme === 'dark' ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
          )}>
            <div className="flex items-center justify-between mb-8">
              <h3 className={cn("text-lg font-black tracking-tight", state.uiTheme === 'dark' ? "text-slate-200" : "text-slate-800")}>Model Evolution Timeline</h3>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-indigo-500" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Accuracy</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Stability</span>
                </div>
              </div>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={state.chartData}>
                  <defs>
                    <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorStab" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={state.uiTheme === 'dark' ? '#1e293b' : '#e2e8f0'} />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <YAxis hide domain={[0, 1]} />
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '16px', 
                      border: 'none', 
                      backgroundColor: state.uiTheme === 'dark' ? '#0f172a' : '#ffffff',
                      boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'
                    }} 
                  />
                  <Area type="monotone" dataKey="accuracy" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorAcc)" />
                  <Area type="monotone" dataKey="stability" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorStab)" opacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={cn(
            "p-8 rounded-[40px] border flex flex-col transition-all duration-500",
            state.uiTheme === 'dark' ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
          )}>
            <h3 className={cn("text-lg font-black tracking-tight mb-6", state.uiTheme === 'dark' ? "text-slate-200" : "text-slate-800")}>Log Density Matrix</h3>
            <div className="flex-1 min-h-0">
               <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                    {barData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={
                        entry.name === 'success' ? '#10b981' : 
                        entry.name === 'error' ? '#f43f5e' : 
                        entry.name === 'ai' ? '#c084fc' : '#6366f1'
                      } />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-slate-400">Total System Events</span>
                <span className="text-sm font-black text-slate-800 dark:text-white">{state.logs.length}</span>
              </div>
            </div>
          </div>
        </div>

        <div className={cn(
          "w-full p-8 rounded-[40px] border transition-all duration-500",
          state.uiTheme === 'dark' ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
        )}>
          <div className="flex items-center justify-between mb-8">
            <h3 className={cn("text-lg font-black tracking-tight", state.uiTheme === 'dark' ? "text-slate-200" : "text-slate-800")}>Activity Heat Map</h3>
            <div className="flex items-center space-x-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <Activity className="w-3.5 h-3.5" />
              <span>24h System Load Pulse</span>
            </div>
          </div>
          
          <div className="flex space-x-1 h-3 overflow-hidden">
            {[...Array(60)].map((_, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0.2 }}
                animate={{ opacity: [0.2, 0.8, 0.2] }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.05 }}
                className={cn(
                  "flex-1 rounded-sm",
                  i % 12 === 0 ? "bg-rose-500" : 
                  i % 8 === 0 ? "bg-amber-400" : "bg-indigo-500"
                )}
              />
            ))}
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-[8px] font-bold text-slate-400">00:00</span>
            <span className="text-[8px] font-bold text-slate-400">12:00</span>
            <span className="text-[8px] font-bold text-slate-400">23:59</span>
          </div>
        </div>

        <div className={cn(
          "w-full p-8 rounded-[40px] border transition-all duration-500",
          state.uiTheme === 'dark' ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
        )}>
          <div className="flex items-center justify-between mb-8">
            <h3 className={cn("text-lg font-black tracking-tight", state.uiTheme === 'dark' ? "text-slate-200" : "text-slate-800")}>Visual Event Timeline</h3>
            <div className="flex items-center space-x-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <Clock className="w-3.5 h-3.5" />
              <span>Full lifecycle audit</span>
            </div>
          </div>
          
          <div className="relative h-24 flex items-center px-4 bg-slate-50 dark:bg-slate-800/30 rounded-3xl overflow-x-auto no-scrollbar">
            <div className="absolute top-1/2 left-0 w-full h-px bg-slate-200 dark:bg-slate-700 -translate-y-1/2" />
            <div className="flex space-x-12 relative z-10">
              {state.logs.slice(-15).map((log, i) => (
                <div key={log.id} className="relative group flex flex-col items-center shrink-0">
                  <div className={cn(
                    "w-4 h-4 rounded-full border-4 border-white dark:border-slate-900 shadow-lg group-hover:scale-150 transition-transform duration-300",
                    log.type === 'success' ? "bg-emerald-500" : 
                    log.type === 'error' ? "bg-rose-500" : 
                    log.type === 'ai' ? "bg-purple-500" : "bg-indigo-500"
                  )} />
                  <div className="absolute -bottom-8 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <span className="text-[9px] font-bold text-slate-500 bg-white dark:bg-slate-900 px-2 py-1 rounded-md shadow-lg border dark:border-slate-800">
                      {log.message.length > 20 ? log.message.slice(0, 20) + '...' : log.message}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const handleTrim = async () => {
    if (!state.lastUploadedFile) {
      addLog("No active PDF file to trim. Please upload one first.", "error");
      return;
    }

    addLog(`Initiating Python-based PDF Trimming for ${state.fileName}...`, 'info');
    addLog(`Targeting pages: ${state.trimRange}`, 'info');
    
    setIsProcessing(true);
    
    try {
      const formData = new FormData();
      formData.append('file', state.lastUploadedFile);
      formData.append('range', state.trimRange);

      const response = await fetch('/api/trim-pdf', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) throw new Error('Trim failed on server');

      const result = await response.json();
      
      if (result.success) {
        // AUTO-INGESTION: Update docText with the content from the trimmed PDF
        setState(prev => ({ 
          ...prev, 
          docText: result.text,
          pdfPages: result.numpages,
          // We don't necessarily update the lastUploadedFile here because it's a base64, 
          // but we have the new text which is the main goal.
        }));
        
        // Trigger download of the trimmed PDF
        const blob = new Blob([Uint8Array.from(atob(result.fileBase64), c => c.charCodeAt(0))], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = result.filename;
        link.click();

        addLog(`PDF Trimmed & Re-Ingested successfully.`, 'success');
        addLog(`Text context updated with ${result.numpages} pages.`, 'info');
        setShowEffect(true);
        setTimeout(() => setShowEffect(false), 3000);
      } else {
        throw new Error(result.error || 'Unknown error');
      }
    } catch (err) {
      addLog(`Trimming/Ingestion failed. Ensure Python environment is setup.`, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleJsonPaste = async () => {
    try {
      // First attempt: Standard JSON parse
      const parsed = JSON.parse(state.jsonPasteText);
      const medicalEntities: MedicalEntity[] = Array.isArray(parsed) 
        ? parsed.map((item: any) => ({
            name: String(item.name || ''),
            value: String(item.value || ''),
            context: String(item.context || '')
          }))
        : Object.entries(parsed).map(([k, v]) => ({ name: k, value: String(v), context: '' }));
      
      setState(prev => ({ ...prev, jsonData: medicalEntities, jsonPasteText: '' }));
      addLog('JSON Dataset pasted successfully.', 'success');
    } catch (err) {
      addLog('Attempting AI Standardization of raw text...', 'ai');
      setIsProcessing(true);
      try {
        const data = await gemini.standardizeJSON(state.jsonPasteText, state.selectedModel);
        if (data) {
          setState(prev => ({ ...prev, jsonData: data, jsonPasteText: '' }));
          addLog('AI successfully standardized and imported dataset.', 'success');
        } else {
          throw new Error('AI returned invalid format');
        }
      } catch (aiErr) {
        addLog('AI Standardization failed. Please provide a valid JSON structure.', 'error');
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const handleMagic = async (magicId: string) => {
    if (isProcessing) return;
    setIsProcessing(true);
    addLog(`Executing WOW AI Magic: ${magicId}...`, 'ai');
    
    try {
      // Different logic for new features
      let prompt = state.currentPrompt;
      if (magicId === 'audit') prompt = "Act as a tough FDA auditor. Find 10 critical gaps in this report.";
      if (magicId === 'delta') prompt = "Analyze this report from the perspective of both Gemini and Med-Path models and highlight discrepancies.";
      if (magicId === 'bridge') prompt = "Extract and map technical specs to specific clinical outcomes in a new table.";
      
      const content = await gemini.generateSummary(
        state.docText,
        state.jsonData,
        state.markdownContent || state.templateText,
        state.skillText,
        state.selectedModel,
        state.outputLanguage,
        prompt
      );
      
      setState(prev => ({ ...prev, markdownContent: content }));
      addLog(`AI Magic [${magicId}] execution successful.`, 'success');
      setShowEffect(true);
      setTimeout(() => setShowEffect(false), 3000);
    } catch (err: any) {
       addLog('Magic failed: ' + err.message, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className={cn(
      "flex h-screen font-sans overflow-hidden select-none transition-colors duration-500",
      state.uiTheme === 'dark' ? "bg-slate-950 text-slate-100" : "bg-[#F0F2F5] text-slate-800"
    )}>
      {/* Visual Effect Overlay */}
      <AnimatePresence>
        {showEffect && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center overflow-hidden"
          >
            {state.selectedEffect === 'Neural Glow' && (
              <motion.div className="w-full h-full bg-blue-500/20 backdrop-blur-md" animate={{ opacity: [0.1, 0.3, 0.1] }} transition={{ duration: 2, repeat: Infinity }} />
            )}
            {state.selectedEffect === 'Matrix Rain' && (
              <div className="flex space-x-2 font-mono text-emerald-500/30 text-[10px] overflow-hidden whitespace-pre">
                {[...Array(60)].map((_, i) => (
                  <motion.div key={i} animate={{ y: [-1000, 1000] }} transition={{ duration: 3 + Math.random() * 5, repeat: Infinity, ease: "linear", delay: Math.random() * 2 }}>
                    {Array.from({length: 40}).map(() => Math.floor(Math.random()*10)).join('\n')}
                  </motion.div>
                ))}
              </div>
            )}
            {state.selectedEffect === 'Data Stream' && (
              <div className="flex flex-col space-y-4 w-full px-20">
                {[...Array(10)].map((_, i) => (
                  <motion.div 
                    key={i} 
                    className="h-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent"
                    animate={{ x: [-1000, 1000], opacity: [0, 1, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </div>
            )}
            {state.selectedEffect === 'Particle Flow' && (
              <div className="relative w-full h-full">
                {[...Array(50)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-1 h-1 bg-indigo-400 rounded-full"
                    initial={{ x: "50%", y: "100%", opacity: 0 }}
                    animate={{ 
                      x: `${20 + Math.random() * 60}%`, 
                      y: "-10%",
                      opacity: [0, 1, 0],
                      scale: [1, 2, 0.5]
                    }}
                    transition={{ duration: 2 + Math.random() * 3, repeat: Infinity, delay: Math.random() * 2 }}
                  />
                ))}
              </div>
            )}
            {state.selectedEffect === 'Quantum Wave' && (
              <motion.div 
                className="w-[800px] h-[800px] rounded-full bg-indigo-500/10 border border-indigo-500/20"
                animate={{ scale: [0.8, 1.2, 0.8], rotate: [0, 360], opacity: [0.2, 0.5, 0.2] }}
                transition={{ duration: 10, repeat: Infinity }}
              />
            )}
            {state.selectedEffect === 'Molecular Warp' && (
              <div className="flex space-x-8">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-24 h-24 rounded-2xl border-2 border-indigo-400/30"
                    animate={{ rotate: [0, 180, 360], scale: [1, 1.5, 1], borderRadius: ["20%", "50%", "20%"] }}
                    transition={{ duration: 4, repeat: Infinity, delay: i * 0.5 }}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={cn(
        "w-72 p-5 flex flex-col border-r z-50 shadow-2xl transition-all duration-500",
        state.uiTheme === 'dark' ? "bg-black border-slate-800 text-slate-400" : "bg-white border-slate-200 text-slate-500"
      )}>
        <div className="mb-10 group cursor-pointer">
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-indigo-900/30 group-hover:scale-110 transition-transform">R</div>
            <div className="flex flex-col">
              <span className={cn(
                "font-bold text-xl tracking-tight transition-colors",
                state.uiTheme === 'dark' ? "text-white" : "text-slate-900"
              )}>MedReg <span className="text-indigo-400">AI</span></span>
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Regulatory Intelligence Agent</span>
            </div>
          </div>
          <div className="h-0.5 w-full bg-gradient-to-r from-indigo-500/50 to-transparent rounded-full" />
        </div>

        <nav className="flex-1 space-y-2">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setState(prev => ({ ...prev, activeTab: id }))}
              className={cn(
                "w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all group",
                state.activeTab === id 
                  ? (state.uiTheme === 'dark' ? "bg-slate-800 text-white border-slate-700 shadow-indigo-500/10" : "bg-indigo-50 text-indigo-700 border-indigo-100 shadow-indigo-100/50")
                  : (state.uiTheme === 'dark' ? "hover:bg-slate-800/50 hover:text-slate-200" : "hover:bg-slate-50 hover:text-slate-900")
              )}
            >
              <div className="flex items-center space-x-3">
                <Icon className={cn("w-4 h-4 transition-colors", state.activeTab === id ? "text-indigo-400" : "text-slate-400 group-hover:text-indigo-400")} />
                <span>{id === 'settings' ? (state.uiLanguage === 'English' ? 'Setup' : '設置') : label}</span>
              </div>
              {state.activeTab === id && <motion.div layoutId="activeTab" className="w-1.5 h-1.5 rounded-full bg-indigo-500" />}
            </button>
          ))}
        </nav>

        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 block">AI Core Status</label>
            <div className={cn(
              "p-3 rounded-xl border flex items-center justify-between",
              state.uiTheme === 'dark' ? "bg-slate-900 border-slate-800" : "bg-slate-50 border-slate-200"
            )}>
              <span className="text-[10px] font-mono text-slate-500 uppercase truncate max-w-[150px]">{state.selectedModel}</span>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>
          </div>
        </div>

        <div className="mt-auto pt-6 border-t border-slate-200 dark:border-slate-800">
          <div className={cn(
            "p-4 rounded-2xl border transition-colors",
            state.uiTheme === 'dark' ? "bg-slate-900/50 border-slate-800" : "bg-slate-50 border-slate-100"
          )}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">System Health</span>
              <Activity className="w-3 h-3 text-indigo-400" />
            </div>
            <div className="space-y-3">
              <div className="h-1 bg-slate-200 dark:bg-slate-800 rounded-full">
                <div className="w-4/5 h-full bg-indigo-500 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Header Ribbon */}
        <header className={cn(
          "h-16 border-b px-8 flex items-center justify-between z-10 shrink-0 transition-colors duration-500",
          state.uiTheme === 'dark' ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
        )}>
          <div className="flex items-center space-x-4 text-slate-400">
            <h2 className={cn(
              "text-sm font-bold uppercase tracking-tighter flex items-center space-x-2",
              state.uiTheme === 'dark' ? "text-slate-200" : "text-slate-700"
            )}>
              <div className="w-1.5 h-6 bg-indigo-600 rounded-full" />
              <span>{TABS.find(t => t.id === state.activeTab)?.label} workspace</span>
            </h2>
          </div>
          
          <div className="flex items-center space-x-3">
            <AnimatePresence>
              {isProcessing && (
                <motion.button 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  onClick={handleStop}
                  className="bg-rose-50 border border-rose-200 text-rose-600 px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 hover:bg-rose-100 transition-colors"
                >
                  <StopCircle className="w-4 h-4" />
                  <span>STOP PROCESS</span>
                </motion.button>
              )}
            </AnimatePresence>
            <button 
              onClick={handleGenerate}
              disabled={isProcessing}
              className={cn(
                "px-6 py-2.5 rounded-xl text-xs font-black tracking-widest flex items-center space-x-2 shadow-xl transition-all active:scale-95 disabled:scale-100 disabled:opacity-50",
                isProcessing ? "bg-slate-100 text-slate-400" : "bg-indigo-600 text-white shadow-indigo-200 hover:bg-indigo-700"
              )}
            >
              {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
              <span>{isProcessing ? 'SYNTHESIZING...' : 'START REVIEW'}</span>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden flex flex-col p-8 space-y-6">
          <div className={cn(
            "flex-1 min-h-0 rounded-3xl border shadow-xl shadow-slate-100 overflow-hidden flex flex-col transition-colors duration-500",
            state.uiTheme === 'dark' ? "bg-slate-900 border-slate-800 shadow-none" : "bg-white border-slate-200"
          )}>
            
            {/* View - Ingestion */}
            {state.activeTab === 'dashboard' && <DashboardView />}
            
            {state.activeTab === 'ingestion' && (
              <div className="flex-1 p-8 overflow-y-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="grid grid-cols-3 gap-8">
                  <div className="col-span-1 space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center space-x-2">
                        <FileText className="w-3.5 h-3.5 text-indigo-500" />
                        <span>Source Document (510k Summary)</span>
                      </h3>
                      <div className="flex space-x-2">
                        <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => handleFileUpload(e, 'doc')} />
                        <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700">
                          <button onClick={() => fileInputRef.current?.click()} disabled={isIngesting} className={cn(
                            "text-[9px] px-3 py-1.5 rounded-md font-black uppercase transition-all duration-200",
                            state.uiTheme === 'dark' ? "text-slate-300 hover:bg-slate-700/50" : "text-slate-600 hover:bg-white hover:shadow-sm",
                            isIngesting && "opacity-50 cursor-not-allowed"
                          )}>
                            {isIngesting ? 'Ingesting...' : 'Upload PDF'}
                          </button>
                          <div className="w-px h-3 bg-slate-300 dark:bg-slate-700 mx-1" />
                          <button 
                            onClick={async () => {
                              try {
                                const text = await navigator.clipboard.readText();
                                if (text) {
                                  setState(prev => ({ ...prev, docText: text }));
                                  addLog('Text pasted from clipboard', 'success');
                                }
                              } catch (err) {
                                addLog('Clipboard access denied', 'error');
                              }
                            }}
                            className={cn(
                              "text-[9px] px-3 py-1.5 rounded-md font-black uppercase transition-all duration-200",
                              state.uiTheme === 'dark' ? "text-slate-300 hover:bg-slate-700/50" : "text-slate-600 hover:bg-white hover:shadow-sm"
                            )}
                          >
                            Paste
                          </button>
                        </div>
                        {state.lastUploadedFile && state.lastUploadedFile.type === 'application/pdf' && (
                          <button 
                            onClick={() => setState(prev => ({ ...prev, activeTab: 'trimmer' }))}
                            className="text-[9px] px-2 py-1 rounded font-bold uppercase bg-indigo-600 text-white hover:bg-indigo-700 transition-colors flex items-center space-x-1"
                          >
                            <Scissors className="w-2.5 h-2.5" />
                            <span>Trim this PDF</span>
                          </button>
                        )}
                      </div>
                    </div>
                    <textarea 
                      value={state.docText}
                      onChange={(e) => setState(prev => ({ ...prev, docText: e.target.value }))}
                      placeholder="Paste your regulatory summary or review notes here..."
                      className={cn(
                        "w-full h-[450px] border rounded-2xl p-6 text-sm font-mono focus:ring-1 focus:ring-indigo-500 outline-none transition-all resize-none shadow-inner",
                        state.uiTheme === 'dark' ? "bg-slate-800/50 border-slate-700 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-600"
                      )}
                    />

                    {/* Ingestion Control Center */}
                    <div className={cn(
                      "mt-6 p-8 rounded-[40px] border flex flex-col justify-between relative overflow-hidden transition-all duration-300",
                      state.uiTheme === 'dark' ? "bg-slate-900 border-slate-800 shadow-2xl shadow-black/20" : "bg-white border-slate-200 shadow-xl shadow-slate-100"
                    )}>
                      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 -mr-16 -mt-16 rounded-full blur-3xl opacity-50" />
                      
                      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                          <div className="flex items-center space-x-3 mb-2">
                            <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
                            <h3 className={cn("text-xl font-black tracking-tight", state.uiTheme === 'dark' ? "text-white" : "text-slate-900")}>Source Analysis Engine</h3>
                          </div>
                          <p className="text-xs text-slate-500 font-medium max-w-md">Extract technical parameters (DSC, ICC, Clinical Performance) from your ingested text to build the Step 4 dataset.</p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-stretch gap-4">
                          <div className={cn(
                            "px-6 py-3 rounded-2xl border flex items-center space-x-4",
                            state.uiTheme === 'dark' ? "bg-slate-800/50 border-slate-700" : "bg-slate-50 border-slate-200"
                          )}>
                            <div className="flex flex-col">
                              <span className="text-[9px] font-black uppercase text-slate-400">Sync Status</span>
                              <span className={cn(
                                "text-xs font-black uppercase tracking-widest mt-0.5",
                                state.jsonData.length > 5 ? "text-emerald-500" : "text-amber-500"
                              )}>
                                {state.jsonData.length > 5 ? 'Populated' : 'Initial State'}
                              </span>
                            </div>
                            <div className={cn(
                              "w-3 h-3 rounded-full",
                              state.jsonData.length > 5 ? "bg-emerald-500 shadow-lg shadow-emerald-500/30" : "bg-amber-500 animate-pulse shadow-lg shadow-amber-500/30"
                            )} />
                          </div>

                          <button 
                            onClick={handleAnalyze}
                            disabled={!state.docText || isAnalyzing}
                            className={cn(
                              "px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all duration-300 flex items-center justify-center space-x-3 shadow-2xl relative overflow-hidden group",
                              !state.docText || isAnalyzing 
                                ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                                : "bg-indigo-600 text-white shadow-indigo-500/40 hover:bg-indigo-700 active:scale-95"
                            )}
                          >
                            {isAnalyzing ? (
                              <RefreshCw className="w-4 h-4 animate-spin" />
                            ) : (
                              <Zap className="w-4 h-4 group-hover:animate-bounce" />
                            )}
                            <span>{isAnalyzing ? 'Extracting Data...' : 'INGEST & ANALYZE SOURCE'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-span-1 space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center space-x-2">
                        <Layers className="w-3.5 h-3.5 text-indigo-500" />
                        <span>Report Template</span>
                      </h3>
                      <button className="text-[9px] bg-indigo-50 text-indigo-600 px-2 py-1 rounded font-bold uppercase">Reset Defaults</button>
                    </div>
                    <textarea 
                      value={state.templateText}
                      onChange={(e) => setState(prev => ({ ...prev, templateText: e.target.value }))}
                      className={cn(
                        "w-full h-[450px] border rounded-2xl p-6 text-sm font-mono focus:ring-1 focus:ring-indigo-500 outline-none transition-all resize-none shadow-inner",
                        state.uiTheme === 'dark' ? "bg-slate-800/50 border-slate-700 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-600"
                      )}
                    />
                  </div>

                  <div className="col-span-1 space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center space-x-2">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                        <span>AI Skill Set (skill.md)</span>
                      </h3>
                      <div className="text-[10px] text-slate-400 font-mono uppercase">Optional</div>
                    </div>
                    <textarea 
                      value={state.skillText}
                      onChange={(e) => setState(prev => ({ ...prev, skillText: e.target.value }))}
                      placeholder="Paste your skill rules (Markdown format) to guide the AI synthesis..."
                      className={cn(
                        "w-full h-[450px] border rounded-2xl p-6 text-xs font-mono focus:ring-1 focus:ring-indigo-500 outline-none transition-all resize-none shadow-inner",
                        state.uiTheme === 'dark' ? "bg-slate-800/50 border-slate-700 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-600"
                      )}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* View - JSON Editor */}
            {state.activeTab === 'editor' && (
              <div className="flex-1 flex flex-col p-8 animate-in fade-in duration-300">
                <div className="grid grid-cols-3 gap-6 mb-8">
                  <div className="col-span-2 flex justify-between items-center bg-slate-900 text-white p-6 rounded-2xl shadow-xl">
                    <div>
                      <h3 className="text-lg font-black tracking-tight flex items-center space-x-3">
                        <Database className="w-5 h-5 text-indigo-400" />
                        <span>Dataset Orchestrator</span>
                      </h3>
                      <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-[0.2em] opacity-80">Structured Entity Management (20 Entities)</p>
                    </div>
                    <div className="flex space-x-3">
                      <input type="file" ref={jsonInputRef} className="hidden" onChange={(e) => handleFileUpload(e, 'json')} />
                      <button onClick={() => jsonInputRef.current?.click()} className="bg-slate-800 hover:bg-slate-700 text-[10px] px-6 py-2.5 rounded-xl font-bold flex items-center space-x-2 transition-colors">
                        <Download className="w-3.5 h-3.5 rotate-180" />
                        <span>UPLOAD JSON</span>
                      </button>
                      <button 
                        onClick={handleAnalyze} 
                        disabled={!state.docText || isAnalyzing}
                        className={cn(
                          "text-[10px] px-6 py-2.5 rounded-xl font-bold flex items-center space-x-2 transition-all shadow-lg shadow-indigo-500/20",
                          !state.docText || isAnalyzing 
                            ? "bg-slate-800 text-slate-500 cursor-not-allowed" 
                            : "bg-indigo-600 text-white hover:bg-indigo-500"
                        )}
                      >
                        {isAnalyzing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                        <span>AI AUTO-EXTRACT</span>
                      </button>
                      <button onClick={downloadJson} className="bg-slate-800 hover:bg-slate-700 text-[10px] px-6 py-2.5 rounded-xl font-bold flex items-center space-x-2 transition-colors">
                        <Download className="w-3.5 h-3.5" />
                        <span>DOWNLOAD JSON</span>
                      </button>
                      <button onClick={addEntity} className="bg-indigo-600 hover:bg-indigo-500 text-[10px] px-6 py-2.5 rounded-xl font-bold flex items-center space-x-2 transition-colors">
                        <Plus className="w-3.5 h-3.5" />
                        <span>ADD ENTITY</span>
                      </button>
                    </div>
                  </div>

                  <div className={cn(
                    "p-6 rounded-2xl flex flex-col border transition-colors duration-500",
                    state.uiTheme === 'dark' ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-200"
                  )}>
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Paste JSON Region</h4>
                    <textarea 
                      value={state.jsonPasteText}
                      onChange={(e) => setState(prev => ({ ...prev, jsonPasteText: e.target.value }))}
                      placeholder='{ "key": "value" } or [ { "name": "..." } ]'
                      className={cn(
                        "flex-1 w-full bg-transparent border-none focus:ring-0 text-xs font-mono resize-none scrollbar-hide",
                        state.uiTheme === 'dark' ? "text-indigo-400" : "text-indigo-600"
                      )}
                    />
                    <button 
                      onClick={handleJsonPaste}
                      className="mt-2 w-full py-2 bg-indigo-600 text-white rounded-lg text-[10px] font-bold"
                    >
                      IMPORT FROM PASTE
                    </button>
                  </div>
                </div>

                <div className={cn(
                  "flex-1 overflow-y-auto no-scrollbar border rounded-2xl transition-colors duration-500",
                  state.uiTheme === 'dark' ? "border-slate-800 bg-slate-900/50" : "border-slate-100 bg-white"
                )}>
                  <table className="w-full text-left border-collapse">
                    <thead className={cn(
                      "sticky top-0 z-10 border-b transition-colors duration-500",
                      state.uiTheme === 'dark' ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
                    )}>
                      <tr>
                        <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest"># ID</th>
                        <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Entity Name</th>
                        <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Logical Value</th>
                        <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Technical Context</th>
                        <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                      </tr>
                    </thead>
                    <tbody className={cn(
                      "divide-y italic font-mono text-[11px] transition-colors duration-500",
                      state.uiTheme === 'dark' ? "divide-slate-800" : "divide-slate-50"
                    )}>
                      {state.jsonData.map((entity, idx) => (
                        <tr key={idx} className={cn(
                          "transition-colors group",
                          state.uiTheme === 'dark' ? "hover:bg-slate-800/30" : "hover:bg-slate-50/50"
                        )}>
                          <td className="p-4 text-slate-500 font-bold">{idx + 1}</td>
                          <td className="p-2">
                            <input 
                              type="text" value={entity.name} 
                              onChange={(e) => handleEntityChange(idx, 'name', e.target.value)}
                              className={cn(
                                "w-full bg-transparent border-none focus:ring-0 p-2 font-bold",
                                state.uiTheme === 'dark' ? "text-slate-300" : "text-slate-700"
                              )} 
                            />
                          </td>
                          <td className="p-2">
                            <input 
                              type="text" value={entity.value} 
                              onChange={(e) => handleEntityChange(idx, 'value', e.target.value)}
                              className="w-full bg-transparent border-none focus:ring-0 p-2 text-indigo-600 font-black" 
                            />
                          </td>
                          <td className="p-2">
                            <input 
                              type="text" value={entity.context} 
                              onChange={(e) => handleEntityChange(idx, 'context', e.target.value)}
                              className="w-full bg-transparent border-none focus:ring-0 p-2 text-slate-500" 
                            />
                          </td>
                          <td className="p-4">
                            <button onClick={() => removeEntity(idx)} className="text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* View - Trimmer */}
            {state.activeTab === 'trimmer' && (
              <div className={cn(
                "flex-1 flex flex-col p-8 animate-in fade-in duration-300 items-center justify-center space-y-8",
                state.uiTheme === 'dark' ? "bg-slate-900/50" : "bg-slate-50/50"
              )}>
                <div className={cn(
                  "max-w-3xl w-full rounded-3xl p-10 border shadow-2xl space-y-8 relative overflow-hidden transition-colors duration-500",
                  state.uiTheme === 'dark' ? "bg-slate-900 border-slate-700" : "bg-white border-slate-200"
                )}>
                  <div className="absolute top-0 right-0 p-10 opacity-5">
                    <Scissors className="w-32 h-32 rotate-45" />
                  </div>

                  <div className="space-y-2">
                    <h1 className={cn(
                      "text-2xl font-black tracking-tighter italic uppercase",
                      state.uiTheme === 'dark' ? "text-white" : "text-slate-900"
                    )}>PDF Multi-page Trimmer</h1>
                    <p className="text-sm text-slate-500">
                      {state.lastUploadedFile 
                        ? `Ready to trim: ${state.fileName}. Process your upload from Step 1.`
                        : "No file uploaded in Step 1. Please upload a PDF first."
                      }
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="bg-slate-900 rounded-2xl p-6 text-white space-y-4 shadow-xl">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active File Details</label>
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center font-bold text-indigo-400">PDF</div>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-slate-200">{state.fileName}</span>
                          <span className="text-[9px] text-slate-500 uppercase">{state.pdfPages} Physical Pages Detected</span>
                        </div>
                      </div>
                      <div className="pt-4 flex items-center justify-between">
                        <span className="text-xs font-bold">Total Pages:</span>
                        <span className="text-sm font-black text-indigo-400">{state.pdfPages}</span>
                      </div>
                    </div>

                    <div className="flex flex-col justify-center space-y-4">
                      <div className="space-y-2">
                        <label className={cn(
                          "text-[10px] font-bold uppercase tracking-widest",
                          state.uiTheme === 'dark' ? "text-slate-400" : "text-slate-500"
                        )}>Trim Sequence (Ex: 1-10, 25)</label>
                        <input 
                          type="text" 
                          value={state.trimRange}
                          onChange={(e) => setState(prev => ({ ...prev, trimRange: e.target.value }))}
                          className={cn(
                            "w-full border rounded-xl p-4 text-xs font-mono focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-lg",
                            state.uiTheme === 'dark' ? "bg-slate-800 border-slate-700 text-indigo-400" : "bg-white border-slate-200 text-indigo-600"
                          )}
                        />
                      </div>
                      <button 
                        onClick={handleTrim}
                        disabled={isProcessing}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-4 rounded-xl shadow-xl shadow-indigo-100 transition-all active:scale-95 flex items-center justify-center space-x-2"
                      >
                        <Download className="w-4 h-4" />
                        <span>DOWNLOAD TRIMMED SOURCE</span>
                      </button>
                    </div>
                  </div>

                  {/* Visual Grid Mock */}
                  <div className="grid grid-cols-10 gap-2 opacity-30 select-none">
                    {[...Array(20)].map((_, i) => (
                      <div key={i} className={cn(
                        "aspect-[3/4] rounded-sm border flex items-center justify-center text-[10px] font-mono", 
                        state.uiTheme === 'dark' ? "bg-slate-800 border-slate-700 text-slate-500" : "bg-slate-100 border-slate-200 text-slate-800",
                        (i < 5 || i > 15) ? (state.uiTheme === 'dark' ? 'bg-indigo-900/30' : 'bg-indigo-50') : ''
                      )}>{i+1}</div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* View - Report Output */}
            {state.activeTab === 'report' && (
              <div className="flex-1 flex flex-col min-h-0 animate-in fade-in duration-500 overflow-hidden">
                <div className={cn(
                  "p-8 flex-1 overflow-y-auto prose prose-sm max-w-none prose-headings:font-black prose-headings:tracking-tighter prose-headings:italic transition-colors duration-500",
                  state.uiTheme === 'dark' ? "bg-slate-900 prose-invert prose-indigo" : "bg-white prose-slate"
                )}>
                  <div className="markdown-content">
                    {state.markdownContent ? (
                      <>

                    <div className={cn(
                          "mb-6 p-4 rounded-xl border flex items-center justify-between",
                          state.uiTheme === 'dark' ? "bg-slate-800/50 border-slate-700" : "bg-slate-50 border-slate-200"
                        )}>
                          <div className="flex items-center space-x-6">
                            <div className="flex items-center space-x-3">
                              <Hash className="w-4 h-4 text-indigo-400" />
                              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                                Estimated Length: {state.markdownContent.split(/\s+/).length} words
                              </span>
                            </div>
                            <div className="h-4 w-px bg-slate-300 dark:bg-slate-700" />
                            <div className="flex items-center space-x-2">
                              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                              <span className="text-[10px] font-bold uppercase text-slate-500 flex items-center space-x-1">
                                <span>Source Anchored:</span>
                                <span className="text-emerald-500 truncate max-w-[150px]">{state.fileName}</span>
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4">
                             <button 
                               onClick={() => setIsEditingReport(!isEditingReport)}
                               className={cn(
                                 "text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-lg transition-all",
                                 isEditingReport 
                                   ? "bg-indigo-600 text-white" 
                                   : "bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-400"
                               )}
                             >
                               {isEditingReport ? 'PREVIEW MODE' : 'EDIT MARKDOWN'}
                             </button>
                             <div className="flex items-center space-x-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                <span className="text-[10px] font-bold text-emerald-500 uppercase">Analysis Complete</span>
                             </div>
                          </div>
                        </div>
                        {isEditingReport ? (
                          <textarea 
                            value={state.markdownContent}
                            onChange={(e) => setState(prev => ({ ...prev, markdownContent: e.target.value }))}
                            className={cn(
                              "w-full h-[600px] p-8 rounded-2xl font-mono text-sm border-none focus:ring-0 resize-none transition-colors",
                              state.uiTheme === 'dark' ? "bg-slate-800 text-slate-300" : "bg-slate-50 text-slate-600"
                            )}
                          />
                        ) : (
                          <ReactMarkdown>{state.markdownContent}</ReactMarkdown>
                        )}
                      </>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center space-y-4 opacity-30 pointer-events-none">
                        <Cpu className="w-16 h-16 animate-pulse" />
                        <span className="font-black tracking-widest uppercase text-xs">Waiting for agent synthesis...</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className={cn(
                  "p-6 border-t shrink-0 transition-colors duration-500",
                  state.uiTheme === 'dark' ? "bg-black border-slate-800" : "bg-slate-50 border-slate-100"
                )}>
                  <div className="flex items-center justify-between">
                    <div className="bg-slate-900 border border-slate-800 text-indigo-400 p-4 rounded-2xl flex-1 mr-6 flex items-center justify-between shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 -mr-8 -mt-8 rounded-full blur-2xl" />
                      
                      <div className="flex items-center space-x-6 relative z-10 w-full">
                        <div className="flex items-center space-x-4 shrink-0">
                          <div className="bg-indigo-500/10 p-2 rounded-lg"><Sparkles className="w-4 h-4" /></div>
                          <div>
                            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Active Report Config</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <select 
                                value={state.outputLanguage}
                                onChange={(e) => setState(prev => ({ ...prev, outputLanguage: e.target.value as OutputLanguage }))}
                                className="bg-slate-800 border border-slate-700 text-[10px] text-white px-2 py-1 rounded outline-none focus:ring-1 focus:ring-indigo-500 font-bold"
                              >
                                <option value="Traditional Chinese">Traditional Chinese</option>
                                <option value="English">English</option>
                              </select>
                            </div>
                          </div>
                        </div>

                        <div className="flex-1">
                          <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Synthesizer Directives (Step 1 + Step 3 Integration)</p>
                          <textarea 
                            value={state.currentPrompt}
                            onChange={(e) => setState(prev => ({ ...prev, currentPrompt: e.target.value }))}
                            placeholder="Add custom analytical focus..."
                            className="text-xs bg-slate-800/50 border border-slate-700 rounded-lg p-2 text-white w-full h-10 focus:ring-1 focus:ring-indigo-500 resize-none font-mono scrollbar-hide"
                          />
                        </div>

                        <div className="flex shrink-0 space-x-3 items-center">
                          <div className="h-10 w-px bg-slate-800 mx-2" />
                          <button 
                            onClick={handleGenerate}
                            disabled={isProcessing}
                            className={cn(
                              "bg-indigo-600 hover:bg-indigo-500 text-[10px] px-8 py-3 rounded-xl font-black transition-all shadow-xl active:scale-95 flex flex-col items-center leading-tight",
                              isProcessing && "opacity-50 grayscale cursor-not-allowed"
                            )}
                          >
                            <span>GENERATE COMPREHENSIVE</span>
                            <span className="text-[8px] opacity-70">3000-4000 WORDS REPORT</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                       <button 
                         onClick={downloadReport}
                         disabled={!state.markdownContent}
                         className={cn(
                           "border px-5 py-3 rounded-xl text-[10px] font-bold transition-colors uppercase tracking-widest flex items-center space-x-2",
                           state.uiTheme === 'dark' ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50",
                           !state.markdownContent && "opacity-50 cursor-not-allowed"
                         )}
                       >
                         <Download className="w-3.5 h-3.5" />
                         <span>Download Report</span>
                       </button>
                       <button className="bg-indigo-600 text-white px-5 py-3 rounded-xl text-[10px] font-bold hover:bg-indigo-700 transition-colors uppercase tracking-widest shadow-xl">Share Review</button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* View - Settings */}
            {state.activeTab === 'settings' && (
              <div className="flex-1 flex flex-col p-12 overflow-y-auto animate-in fade-in duration-300 space-y-12 backdrop-blur-3xl">
                <div className="max-w-4xl space-y-8">
                  <div>
                    <h3 className="text-3xl font-black italic tracking-tighter text-indigo-600 uppercase mb-2">Platform Orchestration</h3>
                    <p className="text-sm text-slate-500 font-medium">Configure regulatory guardrails and UI aesthetics.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-12">
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center space-x-2">
                          <Layout className="w-4 h-4 text-indigo-500" />
                          <span>Visual Experience (VFX)</span>
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          {['Neural Glow', 'Matrix Rain', 'Data Stream', 'Particle Flow', 'Quantum Wave', 'Molecular Warp'].map((fx) => (
                            <button 
                              key={fx}
                              onClick={() => setState(prev => ({ ...prev, selectedEffect: fx as VisualEffect }))}
                              className={cn(
                                "p-4 rounded-2xl text-[10px] font-bold transition-all border",
                                state.selectedEffect === fx 
                                  ? "bg-indigo-600 text-white border-indigo-600 shadow-xl" 
                                  : (state.uiTheme === 'dark' ? "bg-slate-800 border-slate-700 text-slate-400 hover:border-indigo-500" : "bg-white border-slate-200 text-slate-600 hover:border-indigo-500")
                              )}
                            >
                              {fx}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center space-x-2">
                          <Settings className="w-4 h-4 text-indigo-500" />
                          <span>Theme Engine</span>
                        </label>
                        <div className="flex space-x-4">
                          {[
                            { id: 'light', label: 'Light (Apollo)', Icon: Sparkles },
                            { id: 'dark', label: 'Dark (Nyx)', Icon: Layers }
                          ].map(t => (
                            <button 
                              key={t.id}
                              onClick={() => setState(prev => ({ ...prev, uiTheme: t.id as any }))}
                              className={cn(
                                "flex-1 flex items-center justify-center space-x-3 p-4 rounded-2xl text-xs font-bold transition-all border",
                                state.uiTheme === t.id 
                                  ? "bg-indigo-600 text-white border-indigo-600 shadow-xl" 
                                  : (state.uiTheme === 'dark' ? "bg-slate-800 border-slate-700 text-slate-400" : "bg-white border-slate-200 text-slate-600")
                              )}
                            >
                              <t.Icon className="w-4 h-4" />
                              <span>{t.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                       <div className="space-y-4">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center space-x-2">
                          <FileType className="w-4 h-4 text-indigo-500" />
                          <span>Interpreted Language</span>
                        </label>
                        <div className="flex space-x-4">
                          {['Traditional Chinese', 'English'].map(lang => (
                            <button 
                              key={lang}
                              onClick={() => setState(prev => ({ ...prev, uiLanguage: lang as any, outputLanguage: lang as any }))}
                              className={cn(
                                "flex-1 p-4 rounded-2xl text-xs font-bold transition-all border",
                                state.uiLanguage === lang 
                                  ? "bg-indigo-600 text-white border-indigo-600 shadow-xl" 
                                  : (state.uiTheme === 'dark' ? "bg-slate-800 border-slate-700 text-slate-400" : "bg-white border-slate-200 text-slate-600")
                              )}
                            >
                              {lang}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center space-x-2">
                          <Cpu className="w-4 h-4 text-indigo-500" />
                          <span>Intelligence Core (Global)</span>
                        </label>
                        <select 
                          value={state.selectedModel}
                          onChange={(e) => setState(prev => ({ ...prev, selectedModel: e.target.value as ModelOption }))}
                          className={cn(
                            "w-full p-4 rounded-2xl text-xs font-bold outline-none border focus:ring-2 focus:ring-indigo-500 transition-all",
                            state.uiTheme === 'dark' ? "bg-slate-800 border-slate-700 text-slate-300" : "bg-white border-slate-200 text-slate-700"
                          )}
                        >
                          <option value="gemini-3-flash-preview">Gemini 3 Flash (Real-time)</option>
                          <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Analytical)</option>
                          <option value="med-path-v4">Med-Path v4.2 (Regulatory Specialized)</option>
                        </select>
                      </div>

                      <div className="space-y-4">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center space-x-2">
                          <Terminal className="w-4 h-4 text-indigo-500" />
                          <span>Extraction Directives (Step 1 to 4)</span>
                        </label>
                        <textarea 
                          value={state.extractionPrompt}
                          onChange={(e) => setState(prev => ({ ...prev, extractionPrompt: e.target.value }))}
                          className={cn(
                            "w-full h-32 p-4 rounded-2xl text-xs font-medium outline-none border focus:ring-2 focus:ring-indigo-500 transition-all resize-none",
                            state.uiTheme === 'dark' ? "bg-slate-800 border-slate-700 text-slate-300" : "bg-white border-slate-200 text-slate-700"
                          )}
                        />
                      </div>

                      <div className="space-y-4">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center space-x-2">
                          <FileType className="w-4 h-4 text-indigo-500" />
                          <span>Report Synthesis Directives (Step 5)</span>
                        </label>
                        <textarea 
                          value={state.currentPrompt}
                          onChange={(e) => setState(prev => ({ ...prev, currentPrompt: e.target.value }))}
                          className={cn(
                            "w-full h-32 p-4 rounded-2xl text-xs font-medium outline-none border focus:ring-2 focus:ring-indigo-500 transition-all resize-none",
                            state.uiTheme === 'dark' ? "bg-slate-800 border-slate-700 text-slate-300" : "bg-white border-slate-200 text-slate-700"
                          )}
                        />
                      </div>

                      <div className="p-6 bg-indigo-600 rounded-3xl text-white shadow-2xl flex items-center justify-between group overflow-hidden relative">
                         <div className="relative z-10">
                           <h4 className="font-black italic text-lg leading-none">AI MAGIC SUITE</h4>
                           <p className="text-[10px] uppercase tracking-widest font-bold mt-1 opacity-80">9 Active Regulatory Modules</p>
                         </div>
                         <Sparkles className="w-12 h-12 opacity-20 group-hover:scale-125 transition-transform absolute -right-2 top-0" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Console / Log Footer */}
        <footer className="h-20 bg-slate-900 border-t border-slate-800 flex items-center px-8 z-10 shrink-0">
          <div className="w-full flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <div className={cn("w-2 h-2 rounded-full", isProcessing ? "bg-indigo-400 animate-ping" : "bg-emerald-500")} />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{isProcessing ? 'Agent Active' : 'Agent Ready'}</span>
              </div>
              <div className="h-6 w-px bg-slate-800" />
              <div className="flex-1 flex overflow-hidden whitespace-nowrap space-x-4 max-w-[600px] text-[10px] font-mono text-slate-500 italic">
                <span className="text-indigo-400 font-bold uppercase tracking-tight">LOG STACK:</span>
                <AnimatePresence mode="popLayout">
                  <motion.span 
                    key={state.logs[state.logs.length - 1]?.id}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    className="truncate"
                  >
                    &gt;&gt; {state.logs[state.logs.length - 1]?.message}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>

            <div className="flex items-center space-x-4">
               <div className="flex flex-col items-end opacity-50">
                 <span className="text-[8px] font-bold text-slate-500">LAST GEN</span>
                 <span className="text-[10px] font-mono text-slate-400">14:52:01.32</span>
               </div>
               <button className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-xl transition-colors">
                 <Terminal className="w-4 h-4" />
               </button>
            </div>
          </div>
        </footer>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: #CBD5E1; }
        
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

        .markdown-content table { border-collapse: collapse; width: 100%; border: 1px solid #E2E8F0; margin: 1.5em 0; border-radius: 8px; overflow: hidden; }
        .markdown-content th { background: #F8FAF7; color: #1E293B; font-weight: 800; text-transform: uppercase; font-size: 10px; letter-spacing: 0.1em; border: 1px solid #E2E8F0; padding: 12px; }
        .markdown-content td { border: 1px solid #E2E8F0; padding: 12px; font-size: 13px; color: #475569; }
        .markdown-content tr:nth-child(even) { background: #FDFDFD; }
        .markdown-content h1, .markdown-content h2, .markdown-content h3 { border-left: 4px solid #4F46E5; padding-left: 1rem; margin-top: 2em; }
        .markdown-content p { line-height: 1.7; color: #334155; }
        
        .scrollbar-hide::-webkit-scrollbar { display: none; }
      `}} />
    </div>
  );
}
