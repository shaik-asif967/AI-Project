import React, { useState, useEffect, useRef, Suspense, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, Float, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { 
  Plus, 
  MessageSquare, 
  BrainCircuit, 
  Activity, 
  ChevronRight, 
  Send, 
  Terminal,
  Zap,
  Layout,
  History,
  Target,
  Bot,
  Menu,
  LogOut,
  Trophy,
  BarChart,
  User as UserIcon,
  Lock,
  Mail,
  Shield,
  ArrowLeft,
  CheckCircle2,
  Cpu
} from 'lucide-react';
import { cn } from './lib/utils';
import { Sender, Message, Session, IntelligenceMetrics, AppView, AuthMode, User, Task } from './types';
import { chatWithAI } from './services/geminiService';

const MOCK_TASKS: Task[] = [
  { id: '1', title: 'Deep Logic Synthesis', category: 'Reasoning', difficulty: 'Advanced', completed: true, score: 95, description: 'Establish a non-linear reasoning chain between disparate data points.' },
  { id: '2', title: 'Quantum Field Mapping', category: 'Physics', difficulty: 'Intermediate', completed: false, score: 0, description: 'Map the intersection between classical observables and quantum states.' },
  { id: '3', title: 'Semantic Bridge Builder', category: 'Linguistics', difficulty: 'Beginner', completed: true, score: 88, description: 'Identify linguistic patterns in highly abstract user inputs.' },
  { id: '4', title: 'Neural Weight Optimization', category: 'AI', difficulty: 'Advanced', completed: false, score: 0, description: 'Calibrate internal neural weights based on user feedback loops.' },
];

function NeuralNetwork({ isProcessing, isGlow }: { isProcessing: boolean, isGlow: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const lineRef = useRef<THREE.LineSegments>(null);
  const particleCount = 40;
  
  // Random points in a sphere
  const points = useMemo(() => {
    const p = [];
    for (let i = 0; i < particleCount; i++) {
      const r = 1.5 + Math.random() * 0.5;
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);
      p.push(new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      ));
    }
    return p;
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.getElapsedTime();
    groupRef.current.rotation.y = time * 0.1;
    
    if (lineRef.current) {
      const positions = lineRef.current.geometry.attributes.position.array as Float32Array;
      let index = 0;
      
      // Dynamic connection logic: connect points that are "active" based on time
      for (let i = 0; i < particleCount; i++) {
        for (let j = i + 1; j < particleCount; j++) {
          const dist = points[i].distanceTo(points[j]);
          const threshold = 1.2 + Math.sin(time + i) * 0.4;
          
          if (dist < threshold && index < positions.length - 6) {
             positions[index++] = points[i].x;
             positions[index++] = points[i].y;
             positions[index++] = points[i].z;
             positions[index++] = points[j].x;
             positions[index++] = points[j].y;
             positions[index++] = points[j].z;
          }
        }
      }
      
      // Fill remaining with last point to "hide" them
      for (let k = index; k < positions.length; k++) {
        positions[k] = points[0].x;
      }
      
      lineRef.current.geometry.attributes.position.needsUpdate = true;
    }

    if (isProcessing) {
      groupRef.current.rotation.y += 0.05;
      groupRef.current.scale.setScalar(1 + Math.sin(time * 10) * 0.05);
    } else {
      groupRef.current.scale.setScalar(1);
    }
  });

  const connectionPositions = useMemo(() => new Float32Array(particleCount * particleCount * 6), []);

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        {/* Core brain-like cluster (Two hemispheres) */}
        <group scale={[0.8, 1, 1.1]}>
          <Sphere args={[0.7, 32, 32]} position={[-0.3, 0, 0]}>
            <MeshDistortMaterial
              color={isGlow ? "#4fc3f7" : "#3b82f6"}
              speed={2}
              distort={0.3}
              roughness={0.2}
              metalness={0.5}
              emissive={isGlow ? "#4fc3f7" : "#3b82f6"}
              emissiveIntensity={isGlow ? 1 : 0.4}
              transparent
              opacity={0.8}
            />
          </Sphere>
          <Sphere args={[0.7, 32, 32]} position={[0.3, 0, 0]}>
            <MeshDistortMaterial
              color={isGlow ? "#4fc3f7" : "#3b82f6"}
              speed={2}
              distort={0.3}
              roughness={0.2}
              metalness={0.5}
              emissive={isGlow ? "#4fc3f7" : "#3b82f6"}
              emissiveIntensity={isGlow ? 1 : 0.4}
              transparent
              opacity={0.8}
            />
          </Sphere>
        </group>

        {/* Neurons */}
        {points.map((p, i) => (
          <mesh key={i} position={p}>
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshStandardMaterial 
              color="#3b82f6" 
              emissive="#3b82f6" 
              emissiveIntensity={isGlow ? 4 : 1} 
            />
          </mesh>
        ))}

        {/* Dynamic Connections */}
        <lineSegments ref={lineRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={connectionPositions.length / 3}
              array={connectionPositions}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#3b82f6" transparent opacity={0.2} depthWrite={false} />
        </lineSegments>
      </Float>
    </group>
  );
}

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('chat');
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  const [showGlow, setShowGlow] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [showAdaptiveNotification, setShowAdaptiveNotification] = useState(false);
  const [hasShownNotification, setHasShownNotification] = useState(false);
  const [botMessage, setBotMessage] = useState("Cortex Neural Engine Active");
  const [chatSuggestions, setChatSuggestions] = useState<string[]>([]);
  const [thinkingLevel, setThinkingLevel] = useState(45);
  const [sessions, setSessions] = useState<Session[]>([
    { id: '1', title: 'Quantum Neural Paths', lastMessage: 'The qubit is the basic unit...', timestamp: Date.now() - 1000000 },
    { id: '2', title: 'React Performance Tips', lastMessage: 'Memoization is key to...', timestamp: Date.now() - 2000000 },
  ]);
  const [activeSessionId, setActiveSessionId] = useState<string>('1');
  const [inputText, setInputText] = useState('');
  const [metrics, setMetrics] = useState<IntelligenceMetrics>({
    confidence: 98.4,
    preferences: ['Temporal Logic', 'Rust Lang', 'Dense Visuals', 'Heuristics Mapping'],
    masteryPoints: 1250,
    tasksCompleted: 12,
    learntConcepts: ['Neural Chains', 'Semantic Vectors', 'Quantum Logic'],
    logs: [
      { id: '1', message: 'Scanning session history...', timestamp: Date.now() - 5000 },
      { id: '2', message: 'Weighting logic: 0.88 -> 0.94', timestamp: Date.now() - 3000 },
    ]
  });

  // Handle post-response glow
  useEffect(() => {
    if (!isLoading && messages.length > 0 && messages[messages.length - 1].sender === Sender.AI) {
      setShowGlow(true);
      const timer = setTimeout(() => setShowGlow(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isLoading, messages]);

  // Update bot state based on messages
  useEffect(() => {
    const aiMessages = messages.filter(m => m.sender === Sender.AI);
    const count = aiMessages.length;

    // Show notification only once at 3 AI messages
    if (count === 3 && !hasShownNotification) {
      setShowAdaptiveNotification(true);
      setHasShownNotification(true);
      const timer = setTimeout(() => setShowAdaptiveNotification(false), 3500); // 3-4 seconds
      return () => clearTimeout(timer);
    } 

    if (messages.length > 0) {
      // Dynamic Thinking Level based on message complexity/count
      setThinkingLevel(Math.min(95, 40 + (count * 8)));

      // Generate context-aware suggestions after each response or input
      const lastMessage = messages[messages.length - 1];
      if (lastMessage) {
        const text = lastMessage.content.toLowerCase();
        
        if (text.includes('quantum') || text.includes('physics')) {
          setChatSuggestions(["Quantum Decoherence", "Bell's Inequality", "Wavefunction Collapse"]);
        } else if (text.includes('code') || text.includes('react') || text.includes('web')) {
          setChatSuggestions(["Component Composition", "Virtual DOM Internals", "Concurrent Rendering"]);
        } else if (text.includes('who') || text.includes('cortex') || text.includes('name')) {
          setChatSuggestions(["Explain Neural Architecture", "Current Version Specs", "Cognitive Capacity"]);
        } else {
          // Use message content length as a pseudorandom seed for variety
          const seed = lastMessage.content.length % 4;
          const genericSets = [
            ["Deep Narrative Audit", "Logical Consistency Check", "Expanded Context Probe"],
            ["Heuristic Pattern Match", "Synthesize Alternative", "Trace Semantic Origin"],
            ["Audit Decision Matrix", "Simulate Future State", "Refine Output Resolution"],
            ["Calibrate Neural Weights", "Bridge Knowledge Gap", "Execute Wisdom Retrieval"]
          ];
          setChatSuggestions(genericSets[seed]);
        }
      }
    }
  }, [messages, hasShownNotification]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: Sender.USER,
      content: inputText,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    const { content, metrics: newMetrics } = await chatWithAI([...messages, userMessage], metrics);

    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      sender: Sender.AI,
      content: content,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, aiMessage]);
    setMetrics(prev => ({
      confidence: newMetrics.confidence,
      preferences: Array.from(new Set([...prev.preferences, ...newMetrics.preferences])),
      masteryPoints: prev.masteryPoints + (newMetrics.masteryPoints || 0),
      tasksCompleted: (newMetrics.masteryPoints && newMetrics.masteryPoints > 30) ? prev.tasksCompleted + 1 : prev.tasksCompleted,
      learntConcepts: Array.from(new Set([...prev.learntConcepts, ...(newMetrics.conceptsLearnt || [])])),
      logs: [
        { id: Date.now().toString(), message: newMetrics.log, timestamp: Date.now() },
        ...prev.logs
      ].slice(0, 10)
    }));
    setIsLoading(false);
  };

  const createNewSession = () => {
    const newSession: Session = {
      id: Date.now().toString(),
      title: 'New Mastery Session',
      lastMessage: 'Starting fresh...',
      timestamp: Date.now()
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setMessages([]);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-density-bg text-[#e0e0e0] font-sans">
      {/* 1. Left Sidebar: Mastery Sessions (Hover to Expand) */}
      <motion.aside 
        onMouseEnter={() => setIsSidebarExpanded(true)}
        onMouseLeave={() => setIsSidebarExpanded(false)}
        initial={false}
        animate={{ width: isSidebarExpanded ? 256 : 24 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="relative flex flex-col border-r border-density-border bg-density-sidebar z-50 group cursor-default"
      >
        {/* Indicator Handle: Vertical stacked lines for the sidebar toggle appearance */}
        <div className={cn(
          "absolute left-0 w-full flex flex-col items-center justify-center gap-1 opacity-40 transition-all duration-300",
          isSidebarExpanded ? "top-6" : "top-8"
        )}>
          <div className="w-5 h-[1.5px] bg-density-accent" />
          <div className="w-5 h-[1.5px] bg-density-accent" />
          <div className="w-5 h-[1.5px] bg-density-accent" />
        </div>

        {/* Glow indicator line when collapsed */}
        {!isSidebarExpanded && (
          <div className="absolute inset-y-0 right-0 w-[1px] bg-density-accent/20 shadow-[0_0_10px_rgba(59,130,246,0.2)]" />
        )}

        <div className={cn(
          "flex flex-col h-full w-64 transition-all duration-300",
          isSidebarExpanded ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
        )}>
          {/* Header to match center */}
          <header className="h-14 flex items-center justify-center border-b border-density-border text-[10px] font-bold text-[#444] tracking-[0.2em] uppercase">
            
          </header>

          <div className="p-4 flex flex-col h-full overflow-hidden">
            <button 
              onClick={createNewSession}
              className="w-full flex items-center justify-start gap-3 px-3 py-2 border border-density-border-focused rounded-md hover:bg-density-surface transition-colors duration-200 group mb-6"
            >
              <Plus className="w-4 h-4 text-density-accent group-hover:rotate-90 transition-transform" />
              <span className="text-sm font-medium">New Session</span>
            </button>
            
            <nav className="space-y-6 mb-8 uppercase tracking-widest text-[#555] font-bold">
              <div>
                <div className="text-[10px] mb-3 px-1">Interface</div>
                <div className="space-y-1">
                  <button 
                    onClick={() => setCurrentView('chat')}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all",
                      currentView === 'chat' ? "bg-density-surface text-density-accent" : "text-[#777] hover:text-white"
                    )}
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Neural Chat</span>
                  </button>
                  <button 
                    onClick={() => setCurrentView('mastery')}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all",
                      currentView === 'mastery' ? "bg-density-surface text-density-accent" : "text-[#777] hover:text-white"
                    )}
                  >
                    <Trophy className="w-4 h-4" />
                    <span>Task Mastery</span>
                  </button>
                </div>
              </div>

              <div>
                <div className="text-[10px] mb-3 px-1">Active Sessions</div>
                <div className="flex-1 overflow-y-auto space-y-1 custom-scrollbar max-h-48">
                  {sessions.map(session => (
                    <button
                      key={session.id}
                      onClick={() => {
                        setActiveSessionId(session.id);
                        setCurrentView('chat');
                      }}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-md text-sm transition-all duration-200 group relative truncate",
                        activeSessionId === session.id && currentView === 'chat'
                          ? "bg-density-surface/50 text-white" 
                          : "text-[#555] hover:bg-density-surface hover:text-[#888]"
                      )}
                    >
                      <span className="truncate">{session.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            </nav>
          </div>

          <div className="mt-auto p-4 border-t border-density-border">
            <button 
              onClick={() => setCurrentView('auth')}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all group",
                currentView === 'auth' ? "bg-density-surface text-density-accent" : "text-[#777] hover:text-white"
              )}
            >
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 shadow-lg group-hover:scale-110 transition-transform flex items-center justify-center">
                {currentUser ? <UserIcon className="w-3 h-3 text-white" /> : <Lock className="w-3 h-3 text-white" />}
              </div>
              <span className="text-sm font-medium truncate">
                {currentUser ? currentUser.username : 'Neural Identity'}
              </span>
            </button>
          </div>
        </div>
      </motion.aside>

      {/* 2. Center Panel: Switching Views */}
      <main className="flex-1 flex flex-col relative bg-density-bg">
        <header className="h-14 flex items-center justify-between px-6 border-b border-density-border text-[10px] font-bold text-[#666] tracking-[0.3em] uppercase">
          <div className="flex items-center gap-2">
            <Cpu className="w-3 h-3 text-density-accent" />
            <span>{currentView === 'chat' ? 'Neural Chat' : currentView === 'mastery' ? 'Mastery Dashboard' : 'Identity Core'}</span>
          </div>
          <div className="flex items-center gap-4 text-[9px] text-[#444] tracking-widest">
            <span>SYNC_LEVEL: {thinkingLevel}%</span>
            <span>OS_V: 4.2.0</span>
          </div>
        </header>

        <div className="flex-1 relative overflow-hidden">
          <AnimatePresence mode="wait">
            {currentView === 'chat' && (
              <motion.div 
                key="chat"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="absolute inset-0 flex flex-col"
              >
                <div className="flex-1 overflow-y-auto px-6 py-8 custom-scrollbar" ref={scrollRef}>
                  <div className="max-w-2xl mx-auto space-y-8">
                    <AnimatePresence mode="popLayout">
                      {messages.length === 0 ? (
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="flex flex-col items-center justify-center h-[50vh] text-center"
                        >
                          <div className="w-10 h-10 rounded bg-density-surface border border-density-border-focused flex items-center justify-center mb-6">
                            <BrainCircuit className="w-5 h-5 text-density-accent" />
                          </div>
                          <h1 className="text-lg font-medium tracking-tight mb-2 text-[#ccc]">CortexAI Interface Initialized</h1>
                          <p className="text-[#555] text-xs max-w-xs leading-relaxed uppercase tracking-tighter">
                            Awaiting input for cognitive synthesis
                          </p>
                        </motion.div>
                      ) : (
                        messages.map((message) => (
                          <motion.div
                            key={message.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={cn(
                              "flex gap-4",
                              message.sender === Sender.USER ? "flex-row-reverse" : "flex-row"
                            )}
                          >
                            <div className={cn(
                              "w-8 h-8 rounded shrink-0 flex items-center justify-center border",
                              message.sender === Sender.USER 
                                ? "bg-density-accent border-density-accent shadow-lg text-white font-bold text-xs" 
                                : "bg-density-surface border-density-border-focused shadow-inner shadow-black/20"
                            )}>
                              {message.sender === Sender.USER ? "US" : <Zap className="w-4 h-4 text-density-accent" />}
                            </div>
                            <div className={cn(
                              "flex flex-col gap-2 min-w-0 max-w-[85%]",
                              message.sender === Sender.USER ? "items-end" : "items-start"
                            )}>
                              <div className={cn(
                                "p-4 rounded-xl text-sm leading-relaxed",
                                message.sender === Sender.USER 
                                  ? "bg-density-surface border border-density-border-focused text-white italic shadow-lg" 
                                  : "text-[#d1d1d1] bg-black/10 selection:bg-density-accent/30"
                              )}>
                                {message.content}
                              </div>
                              <div className="text-[9px] text-[#424242] font-mono flex items-center gap-2 px-1 uppercase tracking-widest">
                                 {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                              </div>
                            </div>
                          </motion.div>
                        ))
                      )}
                    </AnimatePresence>
                    
                    {isLoading && (
                      <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        className="flex items-center gap-4 text-[#444] font-mono text-[10px]"
                      >
                        <div className="w-8 h-8 rounded bg-density-surface border border-density-border-focused flex items-center justify-center">
                          <div className="w-4 h-4 border-2 border-density-accent border-t-transparent rounded-full animate-spin" />
                        </div>
                        <span className="uppercase tracking-[0.2em] font-bold italic">Processing heuristic delta...</span>
                      </motion.div>
                    )}
                  </div>
                </div>

                <div className="p-6 border-t border-density-border bg-gradient-to-b from-transparent to-[#050505]">
                  <form onSubmit={handleSendMessage} className="max-w-2xl mx-auto relative">
                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="Message CortexAI..."
                      className="w-full bg-density-surface border border-density-border-focused rounded-xl px-5 py-4 text-sm focus:outline-none focus:border-density-accent shadow-2xl transition-all placeholder:text-[#444] text-white"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <button 
                        type="submit"
                        disabled={!inputText.trim() || isLoading}
                        className="p-2 rounded-lg bg-density-bg border border-density-border text-[#666] hover:text-density-accent hover:border-density-accent disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            )}

            {currentView === 'mastery' && (
              <motion.div 
                key="mastery"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                className="absolute inset-0 overflow-y-auto px-8 py-10 custom-scrollbar bg-black/20"
              >
                <div className="max-w-5xl mx-auto space-y-12">
                  <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <Trophy className="w-8 h-8 text-density-accent" />
                        <h2 className="text-3xl font-black uppercase tracking-tight text-white">Neural Mastery Core</h2>
                      </div>
                      <p className="text-sm text-[#888] max-w-xl leading-relaxed">
                        Comprehensive audit of your cognitive evolution. Every interaction refines your neural profile and expands your knowledge horizon.
                      </p>
                    </div>
                    <div className="bg-density-surface p-4 rounded-xl border border-density-border-focused flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-[10px] uppercase font-bold text-[#444] mb-1">Current Sync Level</div>
                        <div className="text-lg font-black text-density-accent">{thinkingLevel}%</div>
                      </div>
                      <div className="w-12 h-12 rounded-full border-2 border-density-accent/20 flex items-center justify-center">
                         <div className="w-8 h-8 rounded-full border-t-2 border-density-accent animate-spin" />
                      </div>
                    </div>
                  </header>

                  {/* High-Level Reports */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="p-6 bg-density-surface border border-density-border-focused rounded-2xl relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <BarChart className="w-12 h-12" />
                      </div>
                      <div className="text-[10px] uppercase font-bold text-[#666] mb-4 tracking-widest">Total Mastery</div>
                      <div className="text-4xl font-black text-white mb-2">{metrics.masteryPoints.toLocaleString()}</div>
                      <div className="text-[9px] text-density-accent font-bold uppercase tracking-tighter">Points Accumulated</div>
                    </div>
                    <div className="p-6 bg-density-surface border border-density-border-focused rounded-2xl relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <CheckCircle2 className="w-12 h-12" />
                      </div>
                      <div className="text-[10px] uppercase font-bold text-[#666] mb-4 tracking-widest">Objectives</div>
                      <div className="text-4xl font-black text-white mb-2">{metrics.tasksCompleted}</div>
                      <div className="text-[9px] text-green-500 font-bold uppercase tracking-tighter">Verified Solutions</div>
                    </div>
                    <div className="p-6 bg-density-surface border border-density-border-focused rounded-2xl relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Zap className="w-12 h-12" />
                      </div>
                      <div className="text-[10px] uppercase font-bold text-[#666] mb-4 tracking-widest">Neural Load</div>
                      <div className="text-4xl font-black text-white mb-2">{metrics.learntConcepts.length}</div>
                      <div className="text-[9px] text-yellow-500 font-bold uppercase tracking-tighter">Concepts Ingested</div>
                    </div>
                    <div className="p-6 bg-density-surface border border-density-border-focused rounded-2xl relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Cpu className="w-12 h-12" />
                      </div>
                      <div className="text-[10px] uppercase font-bold text-[#666] mb-4 tracking-widest">Efficiency</div>
                      <div className="text-4xl font-black text-white mb-2">94.2<span className="text-sm">%</span></div>
                      <div className="text-[9px] text-purple-400 font-bold uppercase tracking-tighter">Cognitive Flow</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-2 space-y-10">
                      {/* Detailed Task Mastery Report */}
                      <section>
                        <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#666] mb-8 flex items-center gap-3">
                          <div className="w-2 h-2 bg-density-accent rounded-full animate-pulse" />
                          Mastery Evolution Report
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {MOCK_TASKS.map(task => (
                            <motion.div 
                              key={task.id} 
                              whileHover={{ y: -4, borderColor: "rgba(59, 130, 246, 0.5)" }}
                              className="p-6 bg-density-sidebar/50 border border-density-border-focused rounded-2xl transition-all relative overflow-hidden group"
                            >
                              <div className={cn(
                                "absolute top-0 right-0 w-1 h-full",
                                task.completed ? "bg-green-500" : "bg-yellow-500"
                              )} />
                              <div className="flex items-center justify-between mb-4">
                                <span className={cn(
                                  "text-[9px] font-black uppercase px-2 py-1 rounded tracking-widest",
                                  task.completed ? "bg-green-500/10 text-green-400" : "bg-yellow-500/10 text-yellow-500"
                                )}>
                                  {task.completed ? 'SYNCHRONIZED' : 'IN_PROGRESS'}
                                </span>
                                <span className="text-[9px] text-[#555] font-mono tracking-tighter">{task.difficulty}</span>
                              </div>
                              <h4 className="text-base font-bold text-white mb-2">{task.title}</h4>
                              <p className="text-xs text-[#888] leading-relaxed mb-6 h-12 overflow-hidden">{task.description}</p>
                              
                              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 rounded bg-black/40 flex items-center justify-center">
                                    <Target className="w-3 h-3 text-[#444]" />
                                  </div>
                                  <span className="text-[10px] font-bold text-[#555] uppercase tracking-widest">{task.category}</span>
                                </div>
                                {task.completed && (
                                  <div className="bg-black/30 px-3 py-1 rounded-full border border-density-accent/20">
                                    <span className="text-[10px] font-black text-density-accent">{task.score}% CORE_SYNC</span>
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </section>
                    </div>

                    <div className="space-y-10">
                      {/* Learning Progress Summary */}
                      <section className="bg-density-surface/30 p-8 rounded-3xl border border-density-border-focused">
                        <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#666] mb-8 flex items-center gap-3">
                          <BrainCircuit className="w-4 h-4 text-density-accent" />
                          Cognitive Audit
                        </h3>
                        <div className="space-y-6">
                           <div className="p-5 bg-black/40 rounded-2xl border border-white/5">
                              <h4 className="text-[10px] font-black uppercase text-density-accent mb-3 tracking-widest">Top Learned Concepts</h4>
                              <div className="flex flex-wrap gap-2">
                                {metrics.learntConcepts.map((concept) => (
                                  <span key={concept} className="px-3 py-1 bg-density-accent/5 border border-density-accent/20 text-[9px] rounded-md text-white font-mono uppercase">
                                    {concept}
                                  </span>
                                ))}
                              </div>
                           </div>

                           <div className="p-5 bg-black/40 rounded-2xl border border-white/5">
                              <h4 className="text-[10px] font-black uppercase text-purple-400 mb-3 tracking-widest">Neural Affinity</h4>
                              <div className="space-y-4">
                                {metrics.preferences.slice(0, 3).map((pref, i) => (
                                   <div key={pref} className="space-y-2">
                                      <div className="flex justify-between text-[9px] font-bold text-[#666] uppercase">
                                        <span>{pref}</span>
                                        <span>{90 - (i * 12)}%</span>
                                      </div>
                                      <div className="w-full h-1 bg-black/50 rounded-full">
                                         <div className="h-full bg-purple-500 rounded-full" style={{ width: `${90 - (i * 12)}%` }} />
                                      </div>
                                   </div>
                                ))}
                              </div>
                           </div>

                           <div className="p-6 bg-gradient-to-br from-density-accent/10 to-transparent rounded-2xl border border-density-accent/20">
                              <h4 className="text-[11px] font-black text-white uppercase mb-2">Growth Analysis</h4>
                              <p className="text-[11px] text-[#666] leading-relaxed italic">
                                "Cortex has detected a significant pivot towards advanced architectural patterns. Your ability to bridge divergent semantic concepts is increasing by 4.2% per session."
                              </p>
                           </div>
                        </div>
                      </section>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {currentView === 'auth' && (
              <motion.div 
                key="auth"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="absolute inset-0 flex items-center justify-center p-8 overflow-y-auto custom-scrollbar"
              >
                <div className="w-full max-w-md bg-density-sidebar border border-density-border-focused rounded-3xl p-10 relative overflow-hidden shadow-2xl">
                  {/* Background decoration */}
                  <div className="absolute -top-24 -right-24 w-64 h-64 bg-density-accent/10 rounded-full blur-3xl" />
                  <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />

                  <div className="relative z-10 text-center mb-10">
                    <div className="w-16 h-16 rounded-2xl bg-black/40 border border-density-accent/30 flex items-center justify-center mx-auto mb-6 shadow-xl shadow-density-accent/10">
                      <Cpu className="w-8 h-8 text-density-accent" />
                    </div>
                    <h2 className="text-2xl font-black uppercase tracking-tight text-white mb-2">
                      {authMode === 'login' ? 'Recall Identity' : 'Initialize Proto-Link'}
                    </h2>
                    <p className="text-xs text-[#666] uppercase tracking-widest font-bold">
                      Cortex Neural Access Portal v4.2
                    </p>
                  </div>

                  <form className="space-y-6 relative z-10" onSubmit={(e) => {
                    e.preventDefault();
                    setCurrentUser({
                      id: 'user_1',
                      username: 'AetherUser_01',
                      email: 'user@cortex.ai',
                      points: 1250,
                      masteryLevel: 4,
                      joinedAt: Date.now()
                    });
                    setCurrentView('chat');
                  }}>
                    {authMode === 'signup' && (
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-[#555] uppercase ml-1">Username</label>
                        <div className="relative">
                          <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#444]" />
                          <input 
                            type="text" 
                            placeholder="Identify code..."
                            className="w-full bg-black/40 border border-density-border-focused rounded-xl pl-12 pr-4 py-3 text-sm focus:border-density-accent focus:outline-none transition-all placeholder:text-[#333] text-white"
                          />
                        </div>
                      </div>
                    )}
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-[#555] uppercase ml-1">Email Terminal</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#444]" />
                        <input 
                          type="email" 
                          placeholder="neural@address.io"
                          className="w-full bg-black/40 border border-density-border-focused rounded-xl pl-12 pr-4 py-3 text-sm focus:border-density-accent focus:outline-none transition-all placeholder:text-[#333] text-white"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-[#555] uppercase ml-1">Secure Key</label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#444]" />
                        <input 
                          type="password" 
                          placeholder="••••••••"
                          className="w-full bg-black/40 border border-density-border-focused rounded-xl pl-12 pr-4 py-3 text-sm focus:border-density-accent focus:outline-none transition-all placeholder:text-[#333] text-white"
                        />
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-density-accent text-density-bg font-black uppercase text-sm py-4 rounded-xl shadow-xl shadow-density-accent/20 hover:scale-[1.02] active:scale-[0.98] transition-all tracking-widest mt-4"
                    >
                      {authMode === 'login' ? 'Establish Link' : 'Secure Protocol'}
                    </button>
                  </form>

                  <div className="mt-8 text-center relative z-10">
                    <button 
                      onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                      className="text-[10px] font-bold uppercase text-[#444] hover:text-white transition-colors tracking-tighter"
                    >
                      {authMode === 'login' ? 'New Neural Signature? Create Identity' : 'Existing Core? Re-sync'}
                    </button>
                  </div>

                  <div className="mt-10 pt-6 border-t border-white/5 flex items-center justify-center gap-4 grayscale opacity-20 transition-all hover:opacity-100 hover:grayscale-0 pointer-events-none">
                    <Shield className="w-4 h-4" />
                    <span className="text-[8px] font-bold uppercase tracking-widest">End-to-End Neural Encryption Active</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* 3. Right Sidebar: Intelligence Panel */}
      <aside className="w-72 flex flex-col border-l border-density-border bg-density-sidebar">
        <div className="p-5 flex flex-col h-full overflow-y-auto custom-scrollbar">
          
          {/* Rotating 3D AI Logo Section */}
          <div className="flex flex-col items-center mb-10">
            <div className="relative h-48 w-full border border-white/5 bg-black/20 rounded-2xl overflow-hidden group mb-4">
               <div className="absolute inset-0">
                 <Canvas shadows dpr={[1, 2]}>
                   <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={50} />
                   <Suspense fallback={null}>
                      <ambientLight intensity={0.5} />
                      <pointLight position={[10, 10, 10]} intensity={1} />
                      <NeuralNetwork isProcessing={isLoading} isGlow={showGlow} />
                   </Suspense>
                 </Canvas>
               </div>
               
               {/* Glow Overlay */}
               <div className={cn(
                 "absolute inset-0 pointer-events-none transition-opacity duration-1000 bg-density-accent/10",
                 showGlow ? "opacity-100" : "opacity-0"
               )} />
            </div>

            <div className="text-center w-full">
                <div className="flex items-center justify-center gap-2">
                   <BrainCircuit className="w-4 h-4 text-density-accent" />
                   <h1 className="text-sm font-black uppercase tracking-[0.3em] text-white">CortexAI</h1>
                </div>
                {/* Unified bot status below the name if needed, but keeping it minimal as requested */}
            </div>
          </div>

          <div className="space-y-8">
            {/* Thinking Level Section */}
            <section className="px-1">
              <div className="flex justify-between items-end mb-2">
                <label className="text-[10px] font-bold text-[#555] uppercase tracking-tighter">Thinking Intensity</label>
                <span className="text-xl font-mono text-density-accent font-black tracking-tighter">{thinkingLevel}%</span>
              </div>
              <div className="w-full h-1 bg-density-surface rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${thinkingLevel}%` }}
                  transition={{ type: 'spring', damping: 20, stiffness: 50 }}
                  className="h-full bg-density-accent"
                />
              </div>
              <p className="mt-2 text-[9px] text-[#444] italic leading-tight">
                Calibrating based on query depth and neural response patterns.
              </p>
            </section>

            {/* AI Suggested Queries Section */}
            {chatSuggestions.length > 0 && (
              <section className="px-1">
                <label className="text-[10px] font-bold text-[#555] uppercase block mb-4 tracking-widest">Cognitive Branches</label>
                <div className="space-y-2">
                  {chatSuggestions.map((suggestion, i) => (
                    <motion.button 
                      key={i}
                      whileHover={{ x: 4, backgroundColor: "rgba(59, 130, 246, 0.1)" }}
                      onClick={() => setInputText(suggestion)}
                      className="w-full text-left p-3 border border-density-border-focused rounded-lg transition-all group flex items-center justify-between"
                    >
                      <span className="text-[10px] font-medium text-[#ccc] group-hover:text-white tracking-tight">
                        {suggestion}
                      </span>
                      <Plus className="w-3 h-3 text-[#333] group-hover:text-density-accent transition-colors rotate-45" />
                    </motion.button>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Bottom Badge */}
          <div className="mt-auto pt-6 flex flex-col items-center gap-6 border-t border-density-border">
            <div className="w-full flex items-center justify-center gap-1.5 opacity-30 grayscale saturate-0">
               <span className="h-0.5 w-8 bg-[#444]"></span>
               <Target className="w-2 h-2 text-[#444]" />
               <span className="h-0.5 w-8 bg-[#444]"></span>
            </div>
          </div>
        </div>
      </aside>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #222;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #333;
        }
      `}</style>
    </div>
  );
}
