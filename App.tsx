import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  MessageSquare, 
  BarChart2, 
  User as UserIcon, 
  LogOut, 
  BrainCircuit,
  Sparkles,
  ChevronRight,
  Send,
  Mic,
  Play,
  CheckCircle,
  XCircle,
  Trophy,
  Flame,
  Zap,
  Cpu,
  Atom,
  Search,
  Bell,
  Settings,
  Target,
  GraduationCap,
  Pause,
  MoreHorizontal,
  Video
} from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, AreaChart, Area } from 'recharts';
import { Screen, User, Subject, LessonQuestion, ChatMessage } from './types';
import { generateStudyTip, generateLessonContent, chatWithTutor, getHint, generateVideo } from './services/geminiService';
import { GenerateContentResponse } from '@google/genai';

// --- Utilities ---

const cn = (...classes: (string | undefined)[]) => classes.filter(Boolean).join(' ');

// --- Particle Background ---

const ParticleBackground: React.FC = () => {
  const [particles, setParticles] = useState<{id: number, x: number, y: number, size: number, duration: number, delay: number}[]>([]);

  useEffect(() => {
    const count = 15;
    const newParticles = Array.from({ length: count }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 20 + 10,
      delay: Math.random() * 5
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <div 
          key={p.id}
          className="absolute bg-blue-400/20 rounded-full animate-float"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            boxShadow: `0 0 ${p.size * 4}px rgba(59, 130, 246, 0.5)`
          }}
        />
      ))}
      <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-blue-900/10 to-transparent pointer-events-none" />
    </div>
  );
};

// --- Reusable Premium Components ---

const GlassCard: React.FC<{ 
  children: React.ReactNode; 
  className?: string; 
  onClick?: () => void;
  glowColor?: string;
  noPadding?: boolean;
}> = ({ children, className = '', onClick, glowColor = 'rgba(139, 92, 246, 0)', noPadding = false }) => {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "glass-panel relative rounded-3xl transition-all duration-500 group overflow-hidden",
        onClick ? "cursor-pointer hover:-translate-y-1" : "",
        !noPadding && "p-6",
        className
      )}
    >
      {/* Hover Glow Effect */}
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ background: `radial-gradient(600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${glowColor} 0%, transparent 40%)` }}
      />
      
      {/* Ambient inner gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-50 pointer-events-none" />

      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

const Button: React.FC<{ 
  children: React.ReactNode; 
  variant?: 'primary' | 'secondary' | 'ghost' | 'neon'; 
  className?: string; 
  onClick?: () => void; 
  disabled?: boolean;
  icon?: React.ReactNode;
}> = ({ children, variant = 'primary', className = '', onClick, disabled, icon }) => {
  const base = "px-6 py-3.5 rounded-2xl font-bold text-sm tracking-wide transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden";
  
  const variants = {
    primary: "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-[0_8px_20px_-6px_rgba(79,70,229,0.5)] hover:shadow-[0_12px_30px_-8px_rgba(79,70,229,0.7)] hover:scale-[1.02]",
    secondary: "bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:border-white/20 backdrop-blur-md",
    ghost: "text-gray-400 hover:text-white hover:bg-white/5",
    neon: "bg-black border border-cyan-500/50 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] hover:text-cyan-300"
  };

  return (
    <button onClick={onClick} disabled={disabled} className={cn(base, variants[variant], className)}>
      {/* Shimmer effect for primary buttons */}
      {variant === 'primary' && <div className="absolute inset-0 animate-shimmer pointer-events-none opacity-30" />}
      {icon && <span className="mr-1">{icon}</span>}
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </button>
  );
};

// --- 3D Tilt Card Component ---

const TiltCard: React.FC<{ children: React.ReactNode; className?: string; onClick?: () => void }> = ({ children, className, onClick }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -10; // max rotation deg
    const rotateY = ((x - centerX) / centerX) * 10;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
  };

  return (
    <div 
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove} 
      onMouseLeave={handleMouseLeave}
      className={cn(
        "transition-transform duration-200 ease-out transform-style-3d cursor-pointer will-change-transform",
        className
      )}
    >
      {children}
    </div>
  );
};

// --- Confetti Component ---

const Confetti: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {Array.from({ length: 50 }).map((_, i) => (
        <div 
          key={i} 
          className="absolute w-2 h-2 rounded-sm"
          style={{
            left: `${Math.random() * 100}%`,
            top: `-20px`,
            backgroundColor: ['#FF5733', '#33FF57', '#3357FF', '#F333FF', '#FFFF33'][Math.floor(Math.random() * 5)],
            animation: `confetti-fall ${Math.random() * 2 + 2}s linear forwards`,
            animationDelay: `${Math.random()}s`
          }}
        />
      ))}
    </div>
  );
};

// --- Screens ---

const Onboarding: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  return (
    <div className="relative h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#050505]">
      <ParticleBackground />
      
      {/* Central Neural Brain Animation */}
      <div className="relative z-10 mb-16 group cursor-pointer" onClick={onComplete}>
        <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-[80px] animate-pulse-glow"></div>
        <div className="relative w-64 h-64 preserve-3d animate-float">
           {/* Orbital rings */}
           <div className="absolute inset-0 border border-blue-500/30 rounded-full w-full h-full animate-[spin_10s_linear_infinite]"></div>
           <div className="absolute inset-4 border border-purple-500/30 rounded-full w-[calc(100%-32px)] h-[calc(100%-32px)] animate-[spin_15s_linear_infinite_reverse]"></div>
           <div className="absolute inset-8 border border-cyan-500/30 rounded-full w-[calc(100%-64px)] h-[calc(100%-64px)] animate-[spin_8s_linear_infinite]"></div>
           
           {/* Core Brain Icon */}
           <div className="absolute inset-0 flex items-center justify-center">
              <BrainCircuit size={80} className="text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]" />
           </div>
           
           {/* Floating Particles around brain */}
           {[...Array(6)].map((_, i) => (
              <div key={i} className="absolute w-3 h-3 bg-white rounded-full shadow-[0_0_10px_white]"
                   style={{
                     top: '50%', left: '50%',
                     transform: `rotate(${i * 60}deg) translate(120px) rotate(-${i * 60}deg)`,
                     animation: `pulse 2s infinite ${i * 0.2}s`
                   }}
              />
           ))}
        </div>
      </div>

      <div className="z-10 flex flex-col items-center text-center px-6 max-w-2xl">
        <h1 className="text-6xl md:text-7xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-100 to-gray-400 mb-6 tracking-tight">
          IntelliLearn
        </h1>
        <p className="text-2xl text-gray-400 mb-2 font-light tracking-wide">Adaptive AI Tutor</p>
        <div className="h-1 w-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-8"></div>
        <p className="text-lg text-gray-400 mb-12 font-light">"Learn Smarter, Not Harder"</p>
        
        <Button variant="primary" onClick={onComplete} className="text-lg px-12 py-4 group rounded-full">
          Begin Neural Link <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>
    </div>
  );
};

const Auth: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
  const [scanning, setScanning] = useState(true);

  return (
    <div className="h-screen w-full flex items-center justify-center bg-[#050505] px-4 relative overflow-hidden">
       <ParticleBackground />
       
       {/* Ambient background blobs */}
       <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px] animate-pulse"></div>
       <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px] animate-pulse delay-1000"></div>

       <GlassCard className="w-full max-w-md backdrop-blur-3xl border-white/10 z-10 flex flex-col items-center pt-12 pb-8">
          {/* Face ID Simulation */}
          <div className="relative w-24 h-24 mb-8 cursor-pointer group" onClick={() => setScanning(!scanning)}>
            <div className="absolute inset-0 border-2 border-white/20 rounded-3xl"></div>
            <div className="absolute inset-0 flex items-center justify-center text-white/80">
              <UserIcon size={40} />
            </div>
            {scanning && (
              <div className="absolute left-0 right-0 h-1 bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,1)] animate-scan rounded-full"></div>
            )}
            {/* Corner accents */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-blue-500 rounded-tl-xl"></div>
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-blue-500 rounded-tr-xl"></div>
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-blue-500 rounded-bl-xl"></div>
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-blue-500 rounded-br-xl"></div>
          </div>

          <h2 className="text-3xl font-display font-bold mb-2 text-white">Welcome Back</h2>
          <p className="text-gray-400 mb-8 text-center px-8">Biometric verified. Provide credentials to synchronize.</p>
          
          <div className="w-full space-y-4 px-2">
            <div className="group">
              <div className="relative">
                <input type="email" className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:border-blue-500 transition-colors text-white placeholder-gray-600" placeholder="Neural ID" />
                <div className="absolute right-4 top-4 text-gray-600 group-focus-within:text-blue-500 transition-colors"><UserIcon size={20} /></div>
              </div>
            </div>
            <div className="group">
               <div className="relative">
                <input type="password" className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:border-blue-500 transition-colors text-white placeholder-gray-600" placeholder="Passcode" />
               </div>
            </div>
            
            <Button onClick={onLogin} className="w-full mt-4 text-lg">Initialize Session</Button>
            
            <div className="flex gap-4 mt-6">
               <Button variant="secondary" className="flex-1 text-xs" icon={<span className="text-xl">G</span>}>Google</Button>
               <Button variant="secondary" className="flex-1 text-xs" icon={<span className="text-xl"></span>}>Apple</Button>
            </div>
          </div>
       </GlassCard>
    </div>
  );
};

const Dashboard: React.FC<{ onNavigate: (screen: Screen) => void }> = ({ onNavigate }) => {
  const [tip, setTip] = useState("Analyzing neural patterns...");

  useEffect(() => {
    generateStudyTip().then(setTip);
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
        <div>
          <div className="text-blue-400 text-sm font-mono mb-2 flex items-center gap-2"><span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span> SYSTEM ONLINE</div>
          <h1 className="text-4xl font-display font-bold text-white">Hello, Alex</h1>
          <p className="text-gray-400 mt-1 text-lg">Your cognitive performance is up 12% today.</p>
        </div>
        <div className="flex gap-4">
           <GlassCard className="!p-2 !rounded-2xl flex items-center gap-3 px-4 bg-orange-500/10 border-orange-500/30">
             <Flame size={24} className="text-orange-500 fill-orange-500 animate-bounce" />
             <div>
                <div className="text-xs text-orange-200/60 uppercase font-bold">Streak</div>
                <div className="text-xl font-bold text-orange-400 font-mono">12 Days</div>
             </div>
           </GlassCard>
           <GlassCard className="!p-2 !rounded-2xl flex items-center justify-center w-12 h-12 cursor-pointer hover:bg-white/10">
              <Bell size={20} />
           </GlassCard>
        </div>
      </div>

      {/* AI Insight Banner */}
      <div className="relative rounded-3xl overflow-hidden p-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 animate-shimmer">
         <div className="bg-[#0a0a0f] rounded-[20px] p-6 flex items-start gap-4 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-64 h-64 bg-purple-500/20 blur-[80px] rounded-full pointer-events-none"></div>
            <div className="p-3 bg-gradient-to-br from-blue-500 to-violet-600 rounded-2xl shadow-lg text-white">
               <Sparkles size={24} />
            </div>
            <div className="flex-1 z-10">
               <h3 className="text-lg font-bold text-white mb-1">Daily AI Insight</h3>
               <p className="text-gray-300 italic leading-relaxed">"{tip}"</p>
            </div>
         </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Mastery Ring Card */}
        <GlassCard className="relative overflow-hidden group flex flex-col items-center justify-center min-h-[240px]">
           <h3 className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-4 self-start">Overall Mastery</h3>
           <div className="relative w-40 h-40">
              <svg className="w-full h-full transform -rotate-90">
                 <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-gray-800" />
                 <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="10" fill="transparent" strokeDasharray="440" strokeDashoffset="66" className="text-blue-500 drop-shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-1000 ease-out" strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                 <span className="text-4xl font-bold font-display">85%</span>
                 <span className="text-xs text-gray-500">MASTERED</span>
              </div>
           </div>
        </GlassCard>

        {/* Next Goal Card */}
        <GlassCard className="flex flex-col justify-between group">
           <div className="flex justify-between items-start">
              <h3 className="text-gray-400 text-sm font-bold uppercase tracking-wider">Current Objective</h3>
              <Target className="text-pink-500" />
           </div>
           <div>
              <h4 className="text-2xl font-bold mb-2">Calculus III</h4>
              <p className="text-sm text-gray-400 mb-6">Chapter 4: Vector Fields</p>
              <div className="flex items-center gap-4 text-sm">
                 <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-pink-500 to-rose-500 w-[60%] relative">
                       <div className="absolute inset-0 bg-white/20 animate-shimmer"></div>
                    </div>
                 </div>
                 <span className="font-mono text-pink-400">60%</span>
              </div>
           </div>
           <Button variant="secondary" className="mt-6 w-full justify-between group-hover:bg-pink-500/20 group-hover:border-pink-500/50 transition-colors">
              Continue <ChevronRight size={16} />
           </Button>
        </GlassCard>

        {/* XP Chart Card (Mini) */}
        <GlassCard className="flex flex-col justify-between bg-gradient-to-b from-white/5 to-transparent">
           <div className="flex justify-between items-center mb-4">
             <h3 className="text-gray-400 text-sm font-bold uppercase tracking-wider">XP Velocity</h3>
             <div className="text-green-400 text-xs font-bold flex items-center gap-1"><div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[6px] border-b-green-400"></div> +24%</div>
           </div>
           <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={[{v: 20},{v: 40},{v: 35},{v: 50},{v: 45},{v: 70},{v: 85}]}>
                   <defs>
                      <linearGradient id="miniChart" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.5}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                   </defs>
                   <Area type="monotone" dataKey="v" stroke="#8b5cf6" strokeWidth={2} fill="url(#miniChart)" />
                </AreaChart>
              </ResponsiveContainer>
           </div>
           <div className="flex justify-between items-end mt-2">
             <div>
               <div className="text-3xl font-bold text-white">12.4k</div>
               <div className="text-xs text-gray-500">TOTAL XP</div>
             </div>
           </div>
        </GlassCard>
      </div>

      {/* Recommendations Row */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-display font-bold">Recommended Paths</h2>
          <Button variant="ghost" onClick={() => onNavigate(Screen.SUBJECTS)} className="text-sm">View All <ChevronRight size={16} /></Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           {[
             { title: 'Quantum Mechanics', subtitle: 'Wave Functions', color: 'from-cyan-400 to-blue-600', icon: <Atom size={28} /> },
             { title: 'Neural Networks', subtitle: 'Backpropagation', color: 'from-purple-400 to-fuchsia-600', icon: <BrainCircuit size={28} /> },
             { title: 'Organic Chemistry', subtitle: 'Molecular Structure', color: 'from-emerald-400 to-teal-600', icon: <Cpu size={28} /> }
           ].map((item, i) => (
             <TiltCard key={i} className="h-full" onClick={() => onNavigate(Screen.SUBJECTS)}>
                <div className="glass-panel h-full p-6 rounded-3xl border border-white/5 hover:border-white/20 relative overflow-hidden group">
                   <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${item.color} opacity-10 rounded-full blur-[40px] group-hover:opacity-20 transition-opacity`}></div>
                   <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white shadow-lg mb-6 group-hover:scale-110 transition-transform duration-300`}>
                      {item.icon}
                   </div>
                   <h3 className="text-xl font-bold mb-1 group-hover:text-white transition-colors">{item.title}</h3>
                   <p className="text-gray-500 text-sm mb-6">{item.subtitle}</p>
                   <div className="flex items-center text-sm font-bold text-gray-300 group-hover:translate-x-2 transition-transform">
                      Start Module <ChevronRight size={16} className="ml-1 text-blue-400" />
                   </div>
                </div>
             </TiltCard>
           ))}
        </div>
      </div>
      
      {/* Floating Action Button for AI Chat */}
      <div className="fixed bottom-24 md:bottom-8 right-8 z-40">
         <button 
           onClick={() => onNavigate(Screen.CHAT)}
           className="w-16 h-16 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center shadow-[0_0_30px_rgba(124,58,237,0.5)] hover:shadow-[0_0_50px_rgba(124,58,237,0.8)] hover:scale-110 transition-all duration-300 animate-float-delayed group"
         >
           <MessageSquare size={28} className="text-white fill-white" />
           <span className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 rounded-full border-2 border-[#0f172a]"></span>
         </button>
      </div>
    </div>
  );
};

const Subjects: React.FC<{ onSelect: (subject: string) => void }> = ({ onSelect }) => {
  const subjects = [
    { id: 'math', name: 'Mathematics', icon: '📐', color: 'from-pink-500 to-rose-500', bg: 'bg-pink-500/10', border: 'border-pink-500/20' },
    { id: 'science', name: 'Science', icon: '🧬', color: 'from-emerald-500 to-teal-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
    { id: 'history', name: 'History', icon: '🏺', color: 'from-amber-500 to-orange-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
    { id: 'cs', name: 'Computer Science', icon: '💻', color: 'from-blue-600 to-indigo-600', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
    { id: 'lang', name: 'Languages', icon: '💬', color: 'from-violet-500 to-purple-500', bg: 'bg-violet-500/10', border: 'border-violet-500/20' },
    { id: 'art', name: 'Art & Design', icon: '🎨', color: 'from-fuchsia-500 to-pink-500', bg: 'bg-fuchsia-500/10', border: 'border-fuchsia-500/20' },
  ];

  return (
    <div className="h-full overflow-y-auto pb-24">
      <div className="flex items-center justify-between mb-8">
         <h2 className="text-3xl font-display font-bold">Knowledge Base</h2>
         <div className="relative">
            <Search className="absolute left-4 top-3.5 text-gray-500" size={20} />
            <input className="bg-white/5 border border-white/10 rounded-full pl-12 pr-6 py-3 w-64 focus:outline-none focus:border-blue-500 transition-colors" placeholder="Search subjects..." />
         </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {subjects.map((sub) => (
          <TiltCard key={sub.id} onClick={() => onSelect(sub.name)}>
             <div className={`glass-panel h-64 rounded-3xl p-8 relative overflow-hidden group border border-white/5 hover:${sub.border}`}>
                {/* Parallax-like Background shapes */}
                <div className={`absolute -right-12 -top-12 w-48 h-48 bg-gradient-to-br ${sub.color} opacity-20 rounded-full blur-[60px] group-hover:opacity-30 transition-opacity duration-500`}></div>
                
                <div className="relative z-10 h-full flex flex-col justify-between">
                   <div>
                     <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${sub.color} flex items-center justify-center text-3xl shadow-lg mb-6 group-hover:scale-110 transition-transform duration-500`}>
                       {sub.icon}
                     </div>
                     <h3 className="text-2xl font-bold text-white">{sub.name}</h3>
                     <p className="text-gray-400 mt-2 text-sm">12 Modules • 45 Lessons</p>
                   </div>
                   
                   <div className="w-full bg-gray-800/50 h-1.5 rounded-full overflow-hidden mt-4">
                      <div className={`h-full bg-gradient-to-r ${sub.color} w-[45%]`}></div>
                   </div>
                </div>
             </div>
          </TiltCard>
        ))}
      </div>
    </div>
  );
};

const LessonView: React.FC<{ subject: string; onBack: () => void }> = ({ subject, onBack }) => {
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<LessonQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [difficulty, setDifficulty] = useState(50);
  const [showConfetti, setShowConfetti] = useState(false);
  const [hint, setHint] = useState("");
  const [loadingHint, setLoadingHint] = useState(false);

  useEffect(() => {
    const fetchLesson = async () => {
      setLoading(true);
      const diffLabel = difficulty < 40 ? 'Beginner' : difficulty > 70 ? 'Advanced' : 'Intermediate';
      const qs = await generateLessonContent(subject, diffLabel);
      setQuestions(qs);
      setLoading(false);
    };
    fetchLesson();
  }, [subject]); // Keep dependency simple for demo, normally would re-fetch on difficulty release

  const handleAnswer = (idx: number) => {
    if (selectedOption !== null) return; 
    setSelectedOption(idx);
    const correct = idx === questions[currentIndex].correctIndex;
    setIsCorrect(correct);
    
    if (correct) {
      setScore(s => s + 100 + (streak * 10));
      setStreak(s => s + 1);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    } else {
      setStreak(0);
    }
  };

  const handleGetHint = async () => {
    if (hint || loadingHint) return;
    setLoadingHint(true);
    const h = await getHint(questions[currentIndex].question, subject);
    setHint(h);
    setLoadingHint(false);
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsCorrect(null);
      setHint("");
    } else {
      onBack(); 
    }
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
        <div className="relative w-24 h-24">
           <div className="absolute inset-0 border-t-4 border-blue-500 rounded-full animate-spin"></div>
           <div className="absolute inset-2 border-r-4 border-purple-500 rounded-full animate-spin animation-delay-200"></div>
           <div className="absolute inset-4 border-b-4 border-cyan-500 rounded-full animate-spin animation-delay-500"></div>
        </div>
        <h2 className="text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
          Generating Neural Link...
        </h2>
      </div>
    );
  }

  if (questions.length === 0) return <div className="flex flex-col items-center justify-center h-full"><p className="mb-4">Connection Failed.</p><Button onClick={onBack}>Return</Button></div>;

  const currentQ = questions[currentIndex];

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <Confetti active={showConfetti} />
      
      {/* Top Bar */}
      <div className="flex justify-between items-center mb-8">
        <Button variant="ghost" onClick={onBack} className="pl-0 hover:bg-transparent text-gray-400 hover:text-white">
           <ChevronRight className="rotate-180 mr-2" /> Abort Mission
        </Button>
        
        <div className="flex items-center gap-6">
           {/* Difficulty Slider */}
           <div className="flex items-center gap-3 hidden md:flex">
              <span className="text-xs font-bold text-gray-500 uppercase">Difficulty</span>
              <div className="w-32 h-2 bg-gray-800 rounded-full relative group cursor-pointer">
                 <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full" style={{ width: `${difficulty}%` }}></div>
                 <input 
                   type="range" 
                   min="0" max="100" 
                   value={difficulty} 
                   onChange={(e) => setDifficulty(Number(e.target.value))}
                   className="absolute inset-0 opacity-0 cursor-pointer"
                 />
                 <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-lg pointer-events-none transition-all" style={{ left: `${difficulty}%` }}></div>
              </div>
           </div>

           <div className="flex items-center gap-2 bg-black/40 border border-yellow-500/30 px-4 py-2 rounded-xl">
              <Zap size={16} className="text-yellow-400 fill-yellow-400" />
              <span className="font-mono font-bold text-yellow-400">{score} XP</span>
           </div>
        </div>
      </div>

      {/* Progress */}
      <div className="w-full bg-gray-800/50 h-1.5 rounded-full mb-10 overflow-hidden">
        <div 
          className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 h-full rounded-full transition-all duration-700 ease-out relative"
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        >
           <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-r from-transparent to-white/50 skew-x-12 opacity-50"></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Question Area */}
        <div className="lg:col-span-2 space-y-6">
           <GlassCard className="min-h-[400px] flex flex-col justify-center p-10 relative">
              <div className="absolute top-6 left-6 text-xs font-bold text-blue-400 border border-blue-400/30 px-2 py-1 rounded">
                 Q{currentIndex + 1} • AI ADAPTIVE
              </div>
              
              <h2 className="text-3xl font-display font-bold leading-tight mb-8">{currentQ.question}</h2>

              <div className="space-y-4">
                {currentQ.options.map((opt, idx) => (
                  <div 
                    key={idx}
                    onClick={() => handleAnswer(idx)}
                    className={cn(
                      "p-5 rounded-2xl border transition-all duration-300 flex items-center justify-between group cursor-pointer relative overflow-hidden",
                      selectedOption === null 
                        ? "bg-white/5 border-white/10 hover:bg-white/10 hover:border-blue-500/50 hover:scale-[1.01]" 
                        : selectedOption === idx
                          ? isCorrect 
                            ? "bg-green-500/20 border-green-500 text-white" 
                            : "bg-red-500/20 border-red-500 text-white"
                          : idx === currentQ.correctIndex && selectedOption !== null
                            ? "bg-green-500/10 border-green-500/50 text-green-200"
                            : "opacity-40 pointer-events-none"
                    )}
                  >
                    <span className="font-medium text-lg">{opt}</span>
                    <div className="relative z-10">
                      {selectedOption === idx && isCorrect && <CheckCircle size={24} className="text-green-500" />}
                      {selectedOption === idx && !isCorrect && <XCircle size={24} className="text-red-500" />}
                    </div>
                  </div>
                ))}
              </div>
           </GlassCard>

           {/* Feedback Area */}
           {selectedOption !== null && (
             <div className="animate-in fade-in slide-in-from-bottom-4">
               <GlassCard className={cn("border-l-4", isCorrect ? "border-l-green-500" : "border-l-red-500")}>
                 <h3 className="font-bold text-lg mb-2">{isCorrect ? "Excellent! Neural pathway reinforced." : "Not quite right."}</h3>
                 <p className="text-gray-300 leading-relaxed">{currentQ.explanation}</p>
                 <Button onClick={nextQuestion} className="mt-6 w-full" variant="primary">
                   {currentIndex === questions.length - 1 ? 'Complete Module' : 'Next Challenge'}
                 </Button>
               </GlassCard>
             </div>
           )}
        </div>

        {/* Sidebar Helper */}
        <div className="space-y-6">
           {/* Streak Multiplier */}
           <GlassCard className="bg-gradient-to-br from-orange-500/10 to-red-500/10 border-orange-500/20 text-center py-8">
              <div className="text-xs font-bold text-orange-400 uppercase tracking-widest mb-2">Combo Streak</div>
              <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-orange-300 to-red-500 font-display">
                 {streak}x
              </div>
              <div className="text-sm text-gray-400 mt-2">Multiplier Active</div>
           </GlassCard>

           {/* AI Hint */}
           <GlassCard className="relative overflow-hidden">
              <div className="flex items-center gap-2 mb-4 text-purple-300 font-bold">
                 <BrainCircuit size={20} /> AI Tutor
              </div>
              {hint ? (
                <p className="text-sm text-gray-300 italic animate-in fade-in">{hint}</p>
              ) : (
                <div className="text-center py-4">
                  <p className="text-xs text-gray-500 mb-4">Stuck? Ask the neural net.</p>
                  <Button 
                    variant="secondary" 
                    className="w-full text-xs" 
                    onClick={handleGetHint}
                    disabled={loadingHint || selectedOption !== null}
                  >
                    {loadingHint ? 'Analyzing...' : 'Get Hint (-10 XP)'}
                  </Button>
                </div>
              )}
           </GlassCard>
        </div>
      </div>
    </div>
  );
};

const VideoLab: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [ratio, setRatio] = useState<'16:9' | '9:16'>('16:9');
  const [generating, setGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loadingMsg, setLoadingMsg] = useState("Initializing...");

  const msgs = ["Dreaming up the scene...", "Rendering geometry...", "Calculating lighting...", "Applying cinematic filters...", "Finalizing output..."];

  useEffect(() => {
    if (generating) {
      let i = 0;
      const interval = setInterval(() => {
        setLoadingMsg(msgs[i % msgs.length]);
        i++;
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [generating]);

  const handleGenerate = async () => {
    if (!prompt) return;
    setGenerating(true);
    setVideoUrl(null);
    try {
      const url = await generateVideo(prompt, ratio);
      setVideoUrl(url);
    } catch (e: any) {
      console.error(e);
      alert(e.message || "Generation failed. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="pb-24 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700">
       <div className="mb-8">
          <h2 className="text-3xl font-display font-bold mb-2">Visual Synthesis Lab</h2>
          <p className="text-gray-400">Generate cinematic educational content with Veo AI.</p>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
             <GlassCard>
                <label className="block text-sm font-bold text-gray-300 mb-2">Scene Description</label>
                <textarea 
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-4 text-sm focus:border-blue-500 outline-none min-h-[120px] mb-4 text-white"
                  placeholder="Describe a scientific phenomenon, historical event, or abstract concept..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
                
                <label className="block text-sm font-bold text-gray-300 mb-2">Aspect Ratio</label>
                <div className="flex gap-2 mb-6">
                   <button onClick={() => setRatio('16:9')} className={cn("flex-1 py-2 rounded-lg text-xs font-bold transition-all", ratio === '16:9' ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50" : "bg-white/5 text-gray-400 hover:bg-white/10")}>Landscape (16:9)</button>
                   <button onClick={() => setRatio('9:16')} className={cn("flex-1 py-2 rounded-lg text-xs font-bold transition-all", ratio === '9:16' ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50" : "bg-white/5 text-gray-400 hover:bg-white/10")}>Portrait (9:16)</button>
                </div>

                <Button onClick={handleGenerate} disabled={generating || !prompt} className="w-full" variant="primary" icon={<Sparkles size={16}/>}>
                   {generating ? 'Generating...' : 'Generate Video'}
                </Button>
             </GlassCard>
             
             <GlassCard className="bg-blue-900/10 border-blue-500/20">
                <h4 className="font-bold text-blue-400 text-sm mb-2">Pro Tip</h4>
                <p className="text-xs text-blue-200/70 leading-relaxed">Be descriptive about lighting, camera angles, and motion for the best results. Try "Cinematic lighting, 4k detail".</p>
             </GlassCard>
          </div>

          <div className="lg:col-span-2">
             <div className="aspect-video bg-black/40 rounded-3xl border border-white/10 overflow-hidden relative flex items-center justify-center group shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 pointer-events-none"></div>
                {generating ? (
                   <div className="text-center p-8 z-10">
                      <div className="relative w-20 h-20 mx-auto mb-6">
                         <div className="absolute inset-0 border-4 border-blue-500/30 rounded-full"></div>
                         <div className="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
                         <div className="absolute inset-4 bg-blue-500/20 rounded-full blur-md animate-pulse"></div>
                      </div>
                      <h3 className="text-xl font-bold animate-pulse bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">{loadingMsg}</h3>
                      <p className="text-sm text-gray-500 mt-2">This usually takes 1-2 minutes.</p>
                   </div>
                ) : videoUrl ? (
                   <video src={videoUrl} controls className="w-full h-full object-contain z-10" autoPlay loop />
                ) : (
                   <div className="text-center text-gray-600 z-10">
                      <Video size={48} className="mx-auto mb-4 opacity-30" />
                      <p className="font-medium">Video Preview Area</p>
                   </div>
                )}
             </div>
          </div>
       </div>
    </div>
  );
}

const ChatBot: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: "Systems online. I'm IntelliLearn. What shall we explore today?", timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (txt: string = input) => {
    if (!txt.trim()) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: txt, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const history = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

      const stream = await chatWithTutor(history, userMsg.text);
      
      let fullResponse = '';
      const botMsgId = (Date.now() + 1).toString();
      
      setMessages(prev => [...prev, { id: botMsgId, role: 'model', text: '', timestamp: new Date() }]);

      for await (const chunk of stream) {
         const text = (chunk as GenerateContentResponse).text || '';
         fullResponse += text;
         setMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, text: fullResponse } : m));
      }
    } catch (e) {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "Connection interrupted. Please retry.", timestamp: new Date() }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col relative">
       <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-gray-900/0 to-gray-900/0 pointer-events-none"></div>
       
       <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide relative z-10">
         {messages.map((msg) => (
           <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
             {msg.role === 'model' && (
               <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center mr-3 shadow-lg mt-1">
                 <BrainCircuit size={20} className="text-white" />
               </div>
             )}
             <div className={cn(
               "max-w-[75%] p-5 rounded-3xl text-sm leading-relaxed shadow-xl relative overflow-hidden",
               msg.role === 'user' 
                 ? "bg-blue-600 text-white rounded-tr-sm" 
                 : "glass-panel-strong text-gray-200 rounded-tl-sm"
             )}>
               {msg.role === 'user' && <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-violet-600"></div>}
               <span className="relative z-10">{msg.text}</span>
             </div>
           </div>
         ))}
         
         {isTyping && (
           <div className="flex justify-start items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                 <BrainCircuit size={20} className="text-white" />
              </div>
              <div className="bg-white/5 px-6 py-4 rounded-full flex gap-2 border border-white/10">
                 <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                 <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-75"></div>
                 <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce delay-150"></div>
              </div>
           </div>
         )}
         <div ref={bottomRef}></div>
       </div>

       {/* Input Area */}
       <div className="p-6 relative z-20">
          {/* Quick Chips */}
          <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar mb-2">
             {['Explain Quantum Physics', 'Quiz me on History', 'Tips for Calculus', 'My stats?'].map(chip => (
               <button key={chip} onClick={() => handleSend(chip)} className="whitespace-nowrap px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-blue-500/20 hover:border-blue-500/50 transition-colors text-xs font-medium text-gray-300">
                 {chip}
               </button>
             ))}
          </div>

          <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-2 flex items-center gap-2 shadow-2xl">
            <button className="p-3 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white">
               <Mic size={22} />
            </button>
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className="flex-1 bg-transparent border-none focus:outline-none text-white px-2 py-2"
              placeholder="Message IntelliLearn AI..."
            />
            <div className="h-8 w-[1px] bg-white/10 mx-1"></div>
            <button 
              onClick={() => handleSend()}
              disabled={!input.trim()} 
              className="p-3 bg-blue-600 hover:bg-blue-500 rounded-full transition-colors disabled:opacity-50 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]"
            >
               <Send size={20} />
            </button>
          </div>
       </div>
    </div>
  );
};

const Analytics: React.FC = () => {
  const radarData = [
    { subject: 'Math', A: 120, fullMark: 150 },
    { subject: 'Science', A: 98, fullMark: 150 },
    { subject: 'History', A: 86, fullMark: 150 },
    { subject: 'Coding', A: 99, fullMark: 150 },
    { subject: 'Arts', A: 85, fullMark: 150 },
    { subject: 'Lang', A: 65, fullMark: 150 },
  ];

  const lineData = [
    { name: 'Mon', xp: 400 },
    { name: 'Tue', xp: 300 },
    { name: 'Wed', xp: 600 },
    { name: 'Thu', xp: 200 },
    { name: 'Fri', xp: 450 },
    { name: 'Sat', xp: 700 },
    { name: 'Sun', xp: 850 },
  ];

  return (
    <div className="space-y-6 pb-24">
       <div className="flex items-center justify-between">
          <h2 className="text-3xl font-display font-bold">Cognitive Matrix</h2>
          <div className="text-sm text-gray-400">Last updated: Just now</div>
       </div>
       
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <GlassCard className="h-[400px] flex flex-col items-center justify-center relative">
            <h3 className="absolute top-6 left-6 text-gray-400 text-sm font-bold uppercase tracking-wider">Skill Topography</h3>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="55%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }} />
                <Radar name="Alex" dataKey="A" stroke="#8b5cf6" strokeWidth={3} fill="#8b5cf6" fillOpacity={0.2} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(17, 24, 39, 0.8)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }} 
                  itemStyle={{ color: '#c4b5fd' }}
                />
              </RadarChart>
            </ResponsiveContainer>
         </GlassCard>

         <GlassCard className="h-[400px] relative">
            <h3 className="absolute top-6 left-6 text-gray-400 text-sm font-bold uppercase tracking-wider">Synaptic Growth (XP)</h3>
            <div className="absolute top-20 left-0 right-0 bottom-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={lineData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorXp2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#4b5563" tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                  <YAxis stroke="#4b5563" tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(17, 24, 39, 0.8)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} 
                    cursor={{ stroke: '#ffffff20', strokeWidth: 2 }}
                  />
                  <Area type="monotone" dataKey="xp" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorXp2)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
         </GlassCard>
       </div>

       {/* Heatmap / Activity */}
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <GlassCard className="col-span-2 flex items-center gap-8">
           <div className="flex-1">
             <h3 className="text-xl font-bold mb-2">Neural Pathways Strengthened</h3>
             <p className="text-gray-400 text-sm mb-6">Your activity has reinforced 124 concepts this week. Recommended focus: Linear Algebra.</p>
             <div className="flex gap-2">
                {[1,2,3,4,5,6,7].map(d => (
                  <div key={d} className="flex-1 h-2 rounded-full bg-gray-800 overflow-hidden">
                     <div className="h-full bg-blue-500" style={{ opacity: Math.random() * 0.8 + 0.2 }}></div>
                  </div>
                ))}
             </div>
           </div>
           <div className="relative w-32 h-32 flex-shrink-0 hidden md:block">
             <div className="absolute inset-0 bg-purple-500/30 rounded-full blur-[30px] animate-pulse"></div>
             <BrainCircuit className="w-full h-full text-purple-400 relative z-10" strokeWidth={1} />
           </div>
         </GlassCard>

         <GlassCard className="flex flex-col justify-center items-center text-center">
            <div className="w-20 h-20 rounded-full border-4 border-gray-800 flex items-center justify-center mb-4 relative">
               <div className="absolute inset-0 border-4 border-green-500 rounded-full border-t-transparent animate-spin"></div>
               <Zap size={32} className="text-green-400" />
            </div>
            <div className="font-bold text-2xl">Top 5%</div>
            <div className="text-xs text-gray-500 uppercase mt-1">Global Rank</div>
         </GlassCard>
       </div>
    </div>
  );
};

const Profile: React.FC = () => {
  return (
    <div className="pb-24">
      <div className="relative mb-24">
         {/* Cover Image */}
         <div className="h-64 w-full rounded-[3rem] bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 overflow-hidden relative">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-30 mix-blend-overlay"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] to-transparent opacity-60"></div>
         </div>
         
         {/* Avatar Section */}
         <div className="absolute -bottom-16 left-8 md:left-12 flex items-end gap-6">
            <div className="group relative">
               <div className="w-40 h-40 rounded-[2rem] border-4 border-[#0f172a] bg-gray-800 overflow-hidden shadow-2xl relative z-10">
                  <img src="https://api.dicebear.com/9.x/avataaars/svg?seed=Alex&backgroundColor=b6e3f4" alt="Avatar" className="w-full h-full object-cover bg-[#1e293b]" />
               </div>
               <button className="absolute bottom-2 right-2 z-20 bg-blue-600 p-2 rounded-xl shadow-lg hover:bg-blue-500 transition-colors">
                  <Settings size={16} />
               </button>
            </div>
            <div className="mb-4 pb-2">
               <h2 className="text-3xl font-display font-bold text-white">Alex Chen</h2>
               <div className="flex items-center gap-2 text-blue-400">
                  <GraduationCap size={18} />
                  <span className="font-medium">Level 14 Scholar</span>
               </div>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        <div className="lg:col-span-2 space-y-8">
           {/* Achievements */}
           <section>
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><Trophy className="text-yellow-500" /> Rare Badges</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { name: 'Neural Pioneer', icon: '🧠', color: 'from-pink-500 to-rose-500', glow: 'shadow-pink-500/20' },
                  { name: 'Streak Master', icon: '🔥', color: 'from-orange-500 to-amber-500', glow: 'shadow-orange-500/20' },
                  { name: 'Night Owl', icon: '🦉', color: 'from-indigo-500 to-blue-500', glow: 'shadow-indigo-500/20' },
                  { name: 'Polymath', icon: '💎', color: 'from-cyan-500 to-emerald-500', glow: 'shadow-cyan-500/20' }
                ].map((badge, i) => (
                  <GlassCard key={i} className={`flex flex-col items-center text-center py-8 border-none bg-gradient-to-b from-white/5 to-transparent hover:bg-white/10`} glowColor={badge.color}>
                     <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${badge.color} flex items-center justify-center text-3xl shadow-lg mb-4 ${badge.glow} shadow-2xl`}>
                        {badge.icon}
                     </div>
                     <div className="font-bold text-sm text-gray-200">{badge.name}</div>
                     <div className="text-xs text-gray-500 mt-1">Unlocked 2d ago</div>
                  </GlassCard>
                ))}
              </div>
           </section>

           {/* Customization Preview */}
           <section>
             <h3 className="text-xl font-bold mb-6">Avatar Gear</h3>
             <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                {[1,2,3,4,5].map((i) => (
                   <div key={i} className="min-w-[120px] h-[160px] bg-white/5 rounded-2xl border border-white/10 flex flex-col items-center justify-center gap-2 hover:border-blue-500/50 cursor-pointer transition-colors">
                      <div className="w-16 h-16 bg-gray-800 rounded-full"></div>
                      <span className="text-xs text-gray-400">Item {i}</span>
                   </div>
                ))}
             </div>
           </section>
        </div>

        {/* Stats Sidebar */}
        <div className="space-y-6">
           <GlassCard>
              <h3 className="font-bold mb-4">Statistics</h3>
              <div className="space-y-4">
                 <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-gray-400">Total Study Time</span>
                    <span className="font-mono">142h 30m</span>
                 </div>
                 <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-gray-400">Modules Completed</span>
                    <span className="font-mono">24</span>
                 </div>
                 <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-gray-400">Global Rank</span>
                    <span className="font-mono text-green-400">#4,291</span>
                 </div>
              </div>
           </GlassCard>
        </div>
      </div>
    </div>
  );
};

// --- App Shell ---

const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>(Screen.ONBOARDING);
  const [activeTab, setActiveTab] = useState<Screen>(Screen.DASHBOARD);
  const [selectedSubject, setSelectedSubject] = useState<string>('');

  const navigate = (s: Screen) => {
    setScreen(s);
    if ([Screen.DASHBOARD, Screen.SUBJECTS, Screen.CHAT, Screen.VIDEO_LAB, Screen.ANALYTICS, Screen.PROFILE].includes(s)) {
      setActiveTab(s);
    }
  };

  const renderContent = () => {
    switch (screen) {
      case Screen.ONBOARDING: return <Onboarding onComplete={() => setScreen(Screen.AUTH)} />;
      case Screen.AUTH: return <Auth onLogin={() => navigate(Screen.DASHBOARD)} />;
      case Screen.DASHBOARD: return <Dashboard onNavigate={navigate} />;
      case Screen.SUBJECTS: return <Subjects onSelect={(sub) => { setSelectedSubject(sub); setScreen(Screen.LESSON); }} />;
      case Screen.LESSON: return <LessonView subject={selectedSubject} onBack={() => navigate(Screen.SUBJECTS)} />;
      case Screen.CHAT: return <ChatBot />;
      case Screen.VIDEO_LAB: return <VideoLab />;
      case Screen.ANALYTICS: return <Analytics />;
      case Screen.PROFILE: return <Profile />;
      default: return <Dashboard onNavigate={navigate} />;
    }
  };

  const isFullScreen = screen === Screen.ONBOARDING || screen === Screen.AUTH;

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-blue-500/30">
       {/* Desktop Nav */}
       {!isFullScreen && (
         <aside className="hidden lg:flex flex-col w-72 fixed left-0 top-0 bottom-0 border-r border-white/5 bg-[#050505]/80 backdrop-blur-xl z-30">
            <div className="p-8 flex items-center gap-3">
               <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20">
                  <BrainCircuit className="text-white" size={24} />
               </div>
               <span className="font-display font-bold text-xl tracking-tight">IntelliLearn</span>
            </div>
            
            <nav className="flex-1 px-6 space-y-2 mt-4">
              {[
                { id: Screen.DASHBOARD, icon: LayoutDashboard, label: 'Dashboard' },
                { id: Screen.SUBJECTS, icon: BookOpen, label: 'Subjects' },
                { id: Screen.CHAT, icon: MessageSquare, label: 'AI Tutor' },
                { id: Screen.VIDEO_LAB, icon: Video, label: 'Video Lab', badge: 'New' },
                { id: Screen.ANALYTICS, icon: BarChart2, label: 'Analytics' },
                { id: Screen.PROFILE, icon: UserIcon, label: 'Profile' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={cn(
                    "w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group relative overflow-hidden",
                    activeTab === item.id 
                      ? "bg-gradient-to-r from-blue-600/20 to-purple-600/10 text-white shadow-lg shadow-blue-900/10" 
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  )}
                >
                  {activeTab === item.id && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-500 rounded-r-full shadow-[0_0_10px_#3b82f6]"></div>}
                  <item.icon size={20} className={activeTab === item.id ? "text-blue-400 drop-shadow-[0_0_5px_rgba(59,130,246,0.5)]" : "group-hover:text-gray-200"} />
                  <span className="font-medium tracking-wide text-sm">{item.label}</span>
                  {item.badge && <span className="ml-auto text-[10px] font-bold bg-blue-500 text-white px-2 py-0.5 rounded-full">{item.badge}</span>}
                </button>
              ))}
            </nav>
            
            <div className="p-6">
               <GlassCard className="!p-4 !bg-gradient-to-br from-purple-900/30 to-blue-900/30 border-purple-500/20">
                  <div className="flex items-center gap-3 mb-2">
                     <div className="p-2 bg-white/10 rounded-lg"><Target size={16} className="text-purple-400" /></div>
                     <div className="text-xs font-bold text-purple-300 uppercase">Daily Goal</div>
                  </div>
                  <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden mb-2">
                     <div className="bg-gradient-to-r from-purple-500 to-pink-500 w-[75%] h-full"></div>
                  </div>
                  <div className="text-xs text-gray-400">1,200 / 1,600 XP</div>
               </GlassCard>
            </div>

            <div className="p-6 border-t border-white/5">
               <button onClick={() => setScreen(Screen.AUTH)} className="flex items-center gap-3 text-gray-500 hover:text-red-400 transition-colors text-sm px-2">
                  <LogOut size={18} /> Sign Out
               </button>
            </div>
         </aside>
       )}

       {/* Mobile Header */}
       {!isFullScreen && (
         <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#050505]/80 backdrop-blur-lg border-b border-white/5 z-40 flex items-center justify-between px-4">
            <div className="flex items-center gap-2">
               <BrainCircuit className="text-blue-500" size={24} />
               <span className="font-display font-bold text-lg">IntelliLearn</span>
            </div>
            <div className="w-8 h-8 bg-gray-800 rounded-full overflow-hidden border border-white/10">
               <img src="https://api.dicebear.com/9.x/avataaars/svg?seed=Alex&backgroundColor=b6e3f4" alt="User" />
            </div>
         </div>
       )}

       {/* Main Content */}
       <main className={cn(
         "relative z-10 min-h-screen transition-all duration-500",
         !isFullScreen && "lg:pl-72 pt-20 lg:pt-8 px-4 lg:px-12"
       )}>
          {renderContent()}
       </main>

       {/* Mobile Bottom Nav */}
       {!isFullScreen && (
          <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#0a0a0f]/90 backdrop-blur-xl border-t border-white/10 pb-safe pt-2 px-6 z-50 h-20">
             <div className="flex justify-between items-center">
               {[
                 { id: Screen.DASHBOARD, icon: LayoutDashboard },
                 { id: Screen.SUBJECTS, icon: BookOpen },
                 { id: Screen.CHAT, icon: MessageSquare },
                 { id: Screen.VIDEO_LAB, icon: Video }, // Added Video Icon for mobile
                 { id: Screen.PROFILE, icon: UserIcon },
               ].map((item) => (
                 <button 
                   key={item.id}
                   onClick={() => navigate(item.id)}
                   className={cn(
                     "p-3 rounded-2xl transition-all duration-300 relative",
                     activeTab === item.id ? "text-blue-400 -translate-y-2" : "text-gray-500"
                   )}
                 >
                   <div className={cn(
                      "transition-all duration-300",
                      activeTab === item.id && item.id === Screen.CHAT ? "bg-blue-600 p-3 rounded-full shadow-[0_0_20px_rgba(37,99,235,0.5)] text-white -mt-4" : ""
                   )}>
                      <item.icon size={activeTab === item.id && item.id !== Screen.CHAT ? 26 : 24} />
                   </div>
                   {activeTab === item.id && item.id !== Screen.CHAT && (
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-blue-500 rounded-full"></div>
                   )}
                 </button>
               ))}
             </div>
          </div>
       )}
    </div>
  );
};

export default App;