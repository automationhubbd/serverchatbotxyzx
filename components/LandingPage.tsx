import React, { useState, useEffect } from 'react';
import { 
  MessageCircle, 
  Zap, 
  Play, 
  Mic, 
  Image as ImageIcon, 
  ShoppingCart, 
  Globe, 
  Cpu, 
  ShieldCheck, 
  Clock,
  Layers,
  Smartphone,
  ChevronRight,
  TrendingUp,
  Users,
  Check,
  CheckCircle,
  MessageSquare,
  ThumbsUp,
  Send,
  BarChart3,
  Link
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

// --- MICRO-COMPONENTS FOR PREVIEWS ---

const ScanningLine = () => (
    <div className="absolute top-0 left-0 w-full h-[2px] bg-blue-400 shadow-[0_0_10px_#60a5fa] animate-[scan_2s_linear_infinite]"></div>
);

const AudioWave = () => (
    <div className="flex items-end gap-1 h-8">
        {[1,2,3,4,5,6,7].map(i => (
            <div key={i} className="w-1 bg-pink-500 rounded-sm animate-[bounce_1s_infinite]" style={{height: `${Math.random() * 100}%`, animationDelay: `${i * 0.1}s`}}></div>
        ))}
    </div>
);

const SalesmanLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M50 5C25.147 5 5 22.9 5 45C5 57.5 11 68.6 20.5 76L15 95L38 82.5C41.8 83.5 45.8 84 50 84C74.853 84 95 66.1 95 44C95 21.9 74.853 5 50 5Z" stroke="url(#logoGrad)" strokeWidth="4" fill="rgba(168, 85, 247, 0.05)"/>
    <path d="M65 35C65 37.76 62.76 40 60 40C57.24 40 55 37.76 55 35C55 32.24 57.24 30 60 30C62.76 30 65 32.24 65 35ZM45 35C45 37.76 42.76 40 40 40C37.24 40 35 37.76 35 35C35 32.24 37.24 30 40 30C42.76 30 45 32.24 45 35ZM50 65L35 50H65L50 65Z" fill="url(#logoGradLight)"/>
    <defs>
      <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#a855f7" />
        <stop offset="100%" stopColor="#3b82f6" />
      </linearGradient>
      <linearGradient id="logoGradLight" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#d8b4fe" />
        <stop offset="100%" stopColor="#a855f7" />
      </linearGradient>
    </defs>
  </svg>
);

const FacebookLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const WhatsAppLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
  </svg>
);

// --- NEW PROFESSIONAL 3D UI STACK ---
const LevitatingInterface = () => (
    <div className="relative w-[600px] h-[400px] perspective-[2000px] group">
        
        {/* Glow Underneath */}
        <div className="absolute bottom-[-40px] left-1/2 -translate-x-1/2 w-[80%] h-[40px] bg-brand-purple/20 blur-[50px] rounded-[100%]"></div>

        <div className="relative w-full h-full transform transition-all duration-700 ease-out preserve-3d rotate-x-[20deg] rotate-y-[-10deg] rotate-z-[5deg] group-hover:rotate-x-[15deg] group-hover:rotate-y-[-5deg] group-hover:rotate-z-[2deg]">
            
            {/* Layer 1: Back (Analytics) */}
            <div className="absolute top-0 left-10 w-[90%] h-full bg-[#0f172a]/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-6 transform translate-z-[-50px] transition-transform duration-700 group-hover:translate-z-[-30px] opacity-60">
                <div className="flex items-center gap-4 mb-6 opacity-50">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
                <div className="space-y-4 opacity-40">
                     <div className="h-32 bg-gradient-to-t from-blue-500/20 to-transparent rounded-lg w-full border-b border-blue-500/30"></div>
                     <div className="flex gap-2">
                         <div className="h-2 w-1/3 bg-slate-600 rounded"></div>
                         <div className="h-2 w-1/4 bg-slate-600 rounded"></div>
                     </div>
                </div>
            </div>

            {/* Layer 2: Middle (Chat Interface) */}
            <div className="absolute top-[-20px] left-5 w-[90%] h-full bg-[#0f172a] backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-6 transform translate-z-[0px] transition-transform duration-700 group-hover:translate-z-[20px]">
                 <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                     <div className="flex items-center gap-3">
                         {/* CUSTOM LOGO HERE */}
                         <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-purple to-blue-500 flex items-center justify-center p-1.5">
                             <SalesmanLogo className="w-full h-full text-white" />
                         </div>
                         <div>
                             <div className="h-2 w-20 bg-slate-600 rounded mb-1"></div>
                             <div className="h-1.5 w-12 bg-slate-700 rounded"></div>
                         </div>
                     </div>
                     <div className="px-2 py-1 bg-green-500/10 text-green-400 text-[10px] font-bold rounded">ACTIVE</div>
                 </div>
                 
                 <div className="space-y-4 h-[240px] overflow-hidden relative">
                     {/* Incoming Msg */}
                     <div className="flex gap-3">
                         <div className="w-8 h-8 rounded-full bg-slate-700 shrink-0"></div>
                         <div className="bg-slate-800 p-3 rounded-tr-xl rounded-br-xl rounded-bl-xl text-xs text-slate-300">
                             Can I see the velvet sofa?
                         </div>
                     </div>
                     {/* AI Reply */}
                     <div className="flex gap-3 flex-row-reverse">
                         <div className="w-8 h-8 rounded-full bg-brand-purple shrink-0 flex items-center justify-center p-1">
                             <SalesmanLogo className="w-full h-full text-white"/>
                         </div>
                         <div className="bg-brand-purple/10 border border-brand-purple/20 p-3 rounded-tl-xl rounded-bl-xl rounded-br-xl text-xs text-white shadow-[0_0_15px_rgba(168,85,247,0.1)]">
                             Here is the Royal Blue Velvet Sofa. In stock!
                         </div>
                     </div>
                      {/* Product Card */}
                      <div className="ml-11 w-40 h-24 bg-black/40 rounded-lg border border-white/5 relative overflow-hidden group-hover:scale-105 transition-transform">
                          <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=300&q=80" className="w-full h-full object-cover opacity-80" alt="Sofa"/>
                          <div className="absolute bottom-0 left-0 w-full bg-black/60 p-2 text-[10px] text-white font-bold flex justify-between">
                              <span>Velvet Sofa</span>
                              <span>$899</span>
                          </div>
                      </div>
                      
                      {/* New Conversation Lines */}
                       <div className="flex gap-3">
                         <div className="w-8 h-8 rounded-full bg-slate-700 shrink-0"></div>
                         <div className="bg-slate-800 p-3 rounded-tr-xl rounded-br-xl rounded-bl-xl text-xs text-slate-300">
                             Looks great. I'll take one.
                         </div>
                     </div>
                     
                     <div className="flex gap-3 flex-row-reverse">
                         <div className="w-8 h-8 rounded-full bg-brand-purple shrink-0 flex items-center justify-center p-1">
                            <SalesmanLogo className="w-full h-full text-white"/>
                         </div>
                         <div className="bg-brand-purple/10 border border-brand-purple/20 p-3 rounded-tl-xl rounded-bl-xl rounded-br-xl text-xs text-white shadow-[0_0_15px_rgba(168,85,247,0.1)]">
                             Order #9921 placed! Delivery tomorrow. 🚚
                         </div>
                     </div>
                 </div>
            </div>

            {/* Layer 3: Floating Elements (Notifications) */}
            <div className="absolute -right-8 top-10 w-48 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4 shadow-xl transform translate-z-[40px] transition-transform duration-700 group-hover:translate-z-[80px] group-hover:-translate-y-2 animate-float">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center text-green-400">
                        <ShoppingCart className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="text-white text-xs font-bold">New Order</p>
                        <p className="text-slate-400 text-[10px]">$899.00 • Just now</p>
                    </div>
                </div>
            </div>

            <div className="absolute -left-12 bottom-20 w-40 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-3 shadow-xl transform translate-z-[30px] transition-transform duration-700 group-hover:translate-z-[60px] group-hover:translate-y-2" style={{animationDelay: '1s'}}>
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-400">
                        <Users className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="text-white text-xs font-bold">New Lead</p>
                        <p className="text-slate-400 text-[10px]">From WhatsApp</p>
                    </div>
                </div>
            </div>

        </div>
    </div>
);

const FeatureRow = ({ icon: Icon, title, text, color }: { icon: any, title: string, text: string, color: string }) => (
    <div className="flex gap-4 p-4 hover:bg-white/5 border border-transparent hover:border-white/10 transition-all group rounded-xl">
        <div className={`w-12 h-12 bg-${color}-500/10 flex items-center justify-center border border-${color}-500/20 group-hover:scale-105 transition-transform rounded-lg`}>
            <Icon className={`w-6 h-6 text-${color}-400`} />
        </div>
        <div>
            <h4 className={`text-white font-bold text-sm mb-1 group-hover:text-${color}-400 transition-colors`}>{title}</h4>
            <p className="text-slate-400 text-xs leading-relaxed">{text}</p>
        </div>
    </div>
);

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  const [loading, setLoading] = useState(false);
  
  const handleGetStarted = () => {
     onGetStarted();
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white font-sans selection:bg-brand-purple/30 overflow-x-hidden relative">
      
      {/* --- PROFESSIONAL BACKGROUND --- */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {/* Subtle Gradient Spots */}
        <div className="absolute top-0 left-1/4 w-[800px] h-[800px] bg-blue-900/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-purple-900/10 rounded-full blur-[120px]"></div>
        
        {/* Digital Horizon Grid */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
        <div className="absolute bottom-0 left-0 w-full h-[50vh] bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:linear-gradient(to_top,#020617_20%,transparent_100%)] opacity-20"></div>
      </div>

      {/* --- FLOATING NAVBAR --- */}
      <nav className="fixed top-0 left-0 w-full z-50 bg-[#020617]/70 backdrop-blur-md border-b border-white/5 transition-all">
         <div className="max-w-[1600px] mx-auto px-6 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <SalesmanLogo className="w-10 h-10" />
                <div className="leading-none">
                    <h1 className="font-bold text-lg tracking-tight text-white">Salesman<span className="text-brand-purple">Chatbot</span></h1>
                    <p className="text-[10px] text-slate-400 font-mono tracking-widest">AUTOMATION HUB BD</p>
                </div>
            </div>
            
            <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center gap-6 mr-6">
                    <a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Features</a>
                    <a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Pricing</a>
                    <a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Contact</a>
                </div>
                
                <button 
                    onClick={handleGetStarted}
                    className="bg-gradient-to-r from-brand-purple to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white px-6 py-2.5 rounded-lg font-bold text-sm transition-all shadow-lg shadow-purple-900/30 active:scale-95 flex items-center gap-2"
                >
                    Get Started <ChevronRight className="w-4 h-4"/>
                </button>
            </div>
         </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <section className="relative z-10 pt-32 pb-20 px-6 max-w-[1600px] mx-auto flex flex-col lg:flex-row items-center gap-16">
          
          {/* Left: Content */}
          <div className="flex-1 text-center lg:text-left z-20">
              
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider mb-6 animate-in fade-in slide-in-from-bottom-4">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                  </span>
                  v2.0 System Online
              </div>

              <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.1] animate-in fade-in slide-in-from-bottom-6 duration-700">
                  Automate Your Inbox.
                  <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-white">
                      Grow Your Business.
                  </span>
              </h1>

              <p className="text-lg text-slate-400 max-w-xl mx-auto lg:mx-0 mb-10 leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-700">
                  Deploy an AI-powered sales agent that handles customer inquiries, processes orders, and tracks revenue 24/7. No coding required.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 animate-in fade-in slide-in-from-bottom-10 duration-700">
                  <button 
                      onClick={handleGetStarted}
                      className="px-8 py-4 bg-brand-purple hover:bg-purple-600 text-white rounded-xl font-bold text-lg shadow-[0_0_30px_rgba(168,85,247,0.3)] transition-all hover:-translate-y-1 active:translate-y-0 flex items-center gap-2"
                  >
                      <Zap className="w-5 h-5" /> Start Free Trial
                  </button>
                  <button className="px-8 py-4 bg-[#0f172a] hover:bg-[#1e293b] text-white border border-white/10 rounded-xl font-bold text-lg transition-all flex items-center gap-2">
                      <Play className="w-5 h-5 fill-current" /> Watch Demo
                  </button>
              </div>

              <div className="mt-12 flex items-center justify-center lg:justify-start gap-8 text-slate-500 text-sm font-medium">
                  <span className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500"/> No Credit Card</span>
                  <span className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500"/> 14-Day Free Trial</span>
              </div>
          </div>

          {/* Right: 3D Visual */}
          <div className="flex-1 flex justify-center items-center relative z-10 animate-in fade-in zoom-in duration-1000">
               <LevitatingInterface />
          </div>

      </section>

      {/* --- SEAMLESS INTEGRATION PREVIEW (NEW) --- */}
      <section className="py-24 bg-white/5 border-y border-white/5 backdrop-blur-sm relative z-10">
          <div className="max-w-[1400px] mx-auto px-6 text-center">
              <h2 className="text-3xl font-bold text-white mb-16 flex items-center justify-center gap-3">
                  <Link className="w-8 h-8 text-blue-400" /> Seamless Integration Workflow
              </h2>
              
              <div className="flex flex-col md:flex-row items-center justify-center gap-8 relative">
                  {/* Step 1 */}
                  <div className="relative group">
                      <div className="w-64 bg-[#0f172a] rounded-2xl border border-white/10 p-6 shadow-xl relative z-10 group-hover:border-blue-500/50 transition-colors">
                          <button className="w-full py-3 bg-[#1877F2] text-white rounded-lg font-bold text-sm shadow-lg mb-4 flex items-center justify-center gap-2">
                              <FacebookLogo className="w-4 h-4"/> Connect
                          </button>
                          <p className="text-xs text-slate-400">User clicks connect button</p>
                      </div>
                      <div className="absolute top-1/2 -right-8 w-8 h-0.5 bg-white/20 hidden md:block"></div>
                  </div>

                  {/* Arrow */}
                  <div className="hidden md:block text-slate-600"><ChevronRight className="w-8 h-8" /></div>

                  {/* Step 2 */}
                  <div className="relative group">
                      <div className="w-64 bg-white rounded-2xl border border-white/10 p-4 shadow-xl relative z-10 transform scale-105">
                          <div className="flex items-center gap-2 mb-4 border-b pb-2">
                              <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                              <span className="text-[10px] text-slate-500 font-bold">facebook.com/oauth</span>
                          </div>
                          <div className="space-y-2">
                              <div className="h-2 w-3/4 bg-slate-200 rounded"></div>
                              <div className="h-2 w-1/2 bg-slate-200 rounded"></div>
                              <div className="h-8 bg-blue-500 rounded mt-4 w-full"></div>
                          </div>
                          <p className="text-xs text-slate-500 mt-4 text-center">Secure OAuth Approval</p>
                      </div>
                      <div className="absolute top-1/2 -right-8 w-8 h-0.5 bg-white/20 hidden md:block"></div>
                  </div>

                  {/* Arrow */}
                  <div className="hidden md:block text-slate-600"><ChevronRight className="w-8 h-8" /></div>

                  {/* Step 3 */}
                  <div className="relative group">
                      <div className="w-64 bg-[#0f172a] rounded-2xl border border-green-500/30 p-6 shadow-[0_0_30px_rgba(34,197,94,0.2)] relative z-10">
                          <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4 text-green-400">
                              <CheckCircle className="w-8 h-8" />
                          </div>
                          <h4 className="text-white font-bold">Connected!</h4>
                          <p className="text-xs text-slate-400 mt-1">Page Synced Instantly</p>
                      </div>
                  </div>
              </div>
          </div>
      </section>

      {/* --- COMMAND CENTER (8 LIVE PREVIEWS - BOX STYLE) --- */}
      <section className="max-w-[1400px] mx-auto px-4 my-32 relative z-10">
          <div className="flex items-center justify-between mb-10">
              <h2 className="text-2xl font-bold text-white">Live System Telemetry</h2>
              <div className="flex gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-xs font-mono text-green-500">SYSTEM OPERATIONAL</span>
              </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 h-auto">
              {/* ... (Previous Grids Kept As Is) ... */}
              {/* 1. NEURAL CHAT */}
              <div className="col-span-1 lg:col-span-2 row-span-2 bg-[#0f172a]/60 backdrop-blur-md border border-white/5 p-8 relative overflow-hidden group hover:border-blue-500/30 transition-colors rounded-3xl">
                  {/* ... Same content ... */}
                  <div className="absolute inset-0 bg-grid-white/[0.02]"></div>
                  <div className="flex justify-between items-center mb-8 relative z-10">
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400"><MessageCircle className="w-5 h-5" /></div>
                          <span className="text-sm font-bold text-white">Neural Chat</span>
                      </div>
                  </div>
                  
                  <div className="space-y-4 relative z-10 font-sans text-sm h-[320px] overflow-hidden flex flex-col justify-end">
                      <div className="flex gap-4 animate-in fade-in slide-in-from-left-4 duration-500">
                          <div className="w-8 h-8 bg-slate-700 flex items-center justify-center text-[10px] rounded-full text-slate-300 shrink-0">U</div>
                          <div className="bg-slate-800 p-4 border border-white/5 text-slate-300 rounded-2xl rounded-tl-none max-w-[80%]">
                              Show me a modern sofa for my living room.
                          </div>
                      </div>

                      <div className="flex gap-4 flex-row-reverse animate-in fade-in slide-in-from-right-4 duration-500 delay-500">
                          <div className="w-8 h-8 bg-brand-purple flex items-center justify-center text-[10px] text-white font-bold rounded-full p-1.5">
                            <SalesmanLogo className="w-full h-full text-white"/>
                          </div>
                          <div className="bg-brand-purple p-4 text-white relative rounded-2xl rounded-tr-none shadow-lg shadow-purple-900/20 max-w-[80%]">
                              <span>We have this Italian Leather Sectional in stock.</span>
                          </div>
                      </div>

                      <div className="flex gap-4 flex-row-reverse animate-in fade-in slide-in-from-right-4 duration-500 delay-700">
                           <div className="w-8 h-8 shrink-0"></div>
                           <div className="w-48 h-32 rounded-xl border border-white/10 overflow-hidden bg-black/40 relative group-hover:scale-105 transition-transform">
                                <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=300&q=80" className="w-full h-full object-cover" alt="Modern Sofa"/>
                                <div className="absolute bottom-0 inset-x-0 bg-black/60 p-2 text-xs text-white font-bold flex justify-between">
                                    <span>Leather Sofa</span>
                                    <span>$1,299</span>
                                </div>
                           </div>
                      </div>

                      <div className="flex gap-4 animate-in fade-in slide-in-from-left-4 duration-500 delay-1000">
                          <div className="w-8 h-8 bg-slate-700 flex items-center justify-center text-[10px] rounded-full text-slate-300 shrink-0">U</div>
                          <div className="bg-slate-800 p-4 border border-white/5 text-slate-300 rounded-2xl rounded-tl-none max-w-[80%]">
                              What are the dimensions?
                          </div>
                      </div>

                      <div className="flex gap-4 flex-row-reverse animate-in fade-in slide-in-from-right-4 duration-500 delay-1500">
                          <div className="w-8 h-8 bg-brand-purple flex items-center justify-center text-[10px] text-white font-bold rounded-full p-1.5">
                            <SalesmanLogo className="w-full h-full text-white"/>
                          </div>
                          <div className="bg-brand-purple p-4 text-white relative rounded-2xl rounded-tr-none shadow-lg shadow-purple-900/20 max-w-[80%]">
                              <span>It's 8ft long by 5ft wide. Perfect for apartments.</span>
                          </div>
                      </div>

                       <div className="flex gap-4 animate-in fade-in slide-in-from-left-4 duration-500 delay-2000">
                          <div className="w-8 h-8 bg-slate-700 flex items-center justify-center text-[10px] rounded-full text-slate-300 shrink-0">U</div>
                          <div className="bg-slate-800 p-4 border border-white/5 text-slate-300 rounded-2xl rounded-tl-none max-w-[80%]">
                              Great, order it to my saved address.
                          </div>
                      </div>

                      <div className="flex gap-4 flex-row-reverse animate-in fade-in slide-in-from-right-4 duration-500 delay-2500">
                          <div className="w-8 h-8 bg-brand-purple flex items-center justify-center text-[10px] text-white font-bold rounded-full p-1.5">
                             <SalesmanLogo className="w-full h-full text-white"/>
                          </div>
                          <div className="bg-brand-purple p-4 text-white relative rounded-2xl rounded-tr-none shadow-lg shadow-purple-900/20 max-w-[80%]">
                              <span>Confirmed! Order #5542 is being processed. 🛋️</span>
                          </div>
                      </div>
                  </div>
              </div>

              {/* 2. VISION AI */}
              <div className="bg-[#0f172a]/60 backdrop-blur-md border border-white/5 p-6 relative overflow-hidden group hover:border-purple-500/30 transition-colors rounded-3xl">
                  <div className="flex justify-between items-center mb-4 relative z-10">
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400"><ImageIcon className="w-5 h-5" /></div>
                          <span className="text-sm font-bold text-white">Vision AI</span>
                      </div>
                  </div>
                  <div className="relative h-32 bg-black/50 border border-white/10 overflow-hidden flex items-center justify-center rounded-xl">
                      <img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=300&q=80" className="opacity-60 grayscale w-full h-full object-cover" alt="Product" />
                      <ScanningLine />
                      <div className="absolute bottom-2 left-2 right-2 bg-black/80 text-white text-[10px] font-mono border border-purple-500/50 p-2 text-center rounded-lg backdrop-blur-sm">
                          NIKE_AIR_MAX DETECTED (98%)
                      </div>
                  </div>
              </div>

              {/* 3. SONIC WAVE */}
              <div className="bg-[#0f172a]/60 backdrop-blur-md border border-white/5 p-6 relative overflow-hidden hover:border-pink-500/30 transition-colors rounded-3xl">
                   <div className="flex justify-between items-center mb-4 relative z-10">
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-pink-500/10 rounded-lg text-pink-400"><Mic className="w-5 h-5" /></div>
                          <span className="text-sm font-bold text-white">Voice Decode</span>
                      </div>
                  </div>
                  <div className="h-32 flex flex-col items-center justify-center gap-4 border border-white/5 bg-white/5 rounded-xl">
                      <AudioWave />
                      <span className="text-[10px] text-pink-400 font-mono tracking-widest">TRANSCRIBING...</span>
                  </div>
              </div>

              {/* 4. LIVE ORDER */}
              <div className="bg-[#0f172a]/60 backdrop-blur-md border border-white/5 p-6 relative overflow-hidden group hover:border-green-500/30 transition-colors rounded-3xl">
                  <div className="flex justify-between items-center mb-4 relative z-10">
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-500/10 rounded-lg text-green-400"><ShoppingCart className="w-5 h-5" /></div>
                          <span className="text-sm font-bold text-white">Auto Order</span>
                      </div>
                  </div>
                  <div className="bg-white p-4 shadow-xl h-32 flex flex-col mx-2 rounded-xl transform rotate-1 transition-transform group-hover:rotate-0">
                      <div className="border-b border-slate-100 pb-2 mb-2 flex justify-between text-[10px] font-bold text-slate-800">
                          <span>INV-2025-001</span>
                          <span className="text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">PAID</span>
                      </div>
                      <div className="space-y-2 flex-1">
                          <div className="h-2 w-full bg-slate-100 rounded"></div>
                          <div className="h-2 w-2/3 bg-slate-100 rounded"></div>
                      </div>
                      <div className="text-right text-xl font-bold text-slate-900">$120.50</div>
                  </div>
              </div>

              {/* 5. GLOBAL SYNC */}
              <div className="bg-[#0f172a]/60 backdrop-blur-md border border-white/5 p-6 relative overflow-hidden hover:border-orange-500/30 transition-colors rounded-3xl">
                   <div className="flex justify-between items-center mb-4 relative z-10">
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-orange-500/10 rounded-lg text-orange-400"><Globe className="w-5 h-5" /></div>
                          <span className="text-sm font-bold text-white">DB Sync</span>
                      </div>
                  </div>
                  <div className="space-y-2 font-mono text-[10px] text-orange-200/70 overflow-hidden h-32 relative rounded-xl border border-white/5 bg-[#0f172a]/50 p-3">
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0f172a] z-10"></div>
                      {[1,2,3,4].map(i => (
                          <div key={i} className="flex justify-between border-b border-white/5 py-1.5">
                              <span className="text-orange-500">POST /api/v1/sync</span>
                              <span className="text-green-400">200 OK</span>
                          </div>
                      ))}
                  </div>
              </div>

              {/* 6. SENTIMENT */}
              <div className="bg-[#0f172a]/60 backdrop-blur-md border border-white/5 p-6 relative overflow-hidden hover:border-cyan-500/30 transition-colors rounded-3xl">
                  <div className="flex justify-between items-center mb-4 relative z-10">
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-cyan-500/10 rounded-lg text-cyan-400"><Check className="w-5 h-5" /></div>
                          <span className="text-sm font-bold text-white">Intent</span>
                      </div>
                  </div>
                  <div className="flex items-center justify-center h-32 border border-white/5 bg-white/5 rounded-xl">
                      <div className="text-center">
                          <div className="w-3 h-3 bg-cyan-400 rounded-full mx-auto mb-3 animate-ping"></div>
                          <p className="text-lg font-bold text-white tracking-widest">HIGH INTENT</p>
                      </div>
                  </div>
              </div>

               {/* 7. REVENUE */}
               <div className="bg-[#0f172a]/60 backdrop-blur-md border border-white/5 p-8 relative overflow-hidden lg:col-span-2 hover:border-brand-lime/30 transition-colors rounded-3xl">
                  <div className="flex justify-between items-center mb-6 relative z-10">
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-brand-lime/10 rounded-lg text-brand-lime"><BarChart3 className="w-5 h-5" /></div>
                          <span className="text-sm font-bold text-white">Live Revenue</span>
                      </div>
                  </div>
                  <div className="flex items-end gap-6 h-24">
                       <div className="flex-1">
                           <p className="text-5xl lg:text-6xl font-bold text-white tracking-tight">
                               $14,290
                           </p>
                           <p className="text-brand-lime text-sm font-bold mt-2 flex items-center gap-1">
                               <TrendingUp className="w-4 h-4" /> +12.4% today
                           </p>
                       </div>
                       {/* Mini Bar Chart */}
                       <div className="flex items-end gap-1.5 h-16 opacity-50">
                           {[4,6,4,7,8,6,7,9,10].map((h, i) => (
                               <div key={i} className="w-4 bg-brand-lime transition-all duration-1000 rounded-sm" style={{height: `${h*10}%`}}></div>
                           ))}
                       </div>
                  </div>
              </div>

              {/* 8. SYSTEM PULSE */}
              <div className="bg-[#0f172a]/60 backdrop-blur-md border border-white/5 p-6 relative overflow-hidden hover:border-white/30 transition-colors rounded-3xl">
                   <div className="flex justify-between items-center mb-4 relative z-10">
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-white/10 rounded-lg text-white"><Cpu className="w-5 h-5" /></div>
                          <span className="text-sm font-bold text-white">Uptime</span>
                      </div>
                  </div>
                  <div className="relative h-32 flex items-center justify-center border border-white/5 bg-white/5 rounded-xl">
                      <div className="absolute inset-0 bg-green-500/5 animate-pulse"></div>
                      <p className="text-4xl font-bold text-white">99.9%</p>
                  </div>
              </div>

          </div>
      </section>

      {/* --- DETAILED FEATURES --- */}
      <section className="max-w-[1400px] mx-auto px-6 mb-32 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
              
              {/* Feature Block 1: Messaging Engine */}
              <div className="relative">
                  <div className="relative z-10">
                      <h2 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
                          <span className="p-2 bg-brand-purple rounded-lg text-white shadow-lg"><Zap className="w-6 h-6"/></span>
                          Hyper-Speed Messaging Engine
                      </h2>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FeatureRow 
                              icon={Zap} color="purple" 
                              title="Instant Reply" 
                              text="Customer gets an instant response the moment they message." 
                          />
                          <FeatureRow 
                              icon={Cpu} color="blue" 
                              title="Smart AI System" 
                              text="Detects customer intent and sends product image, price, color, and details automatically." 
                          />
                          <FeatureRow 
                              icon={Smartphone} color="green" 
                              title="Auto Order & Notify" 
                              text="Receive order alerts instantly on mobile or dashboard." 
                          />
                          <FeatureRow 
                              icon={Layers} color="orange" 
                              title="Full Funnel Auto" 
                              text="From first message to order confirmation, everything is fully automated." 
                          />
                          <FeatureRow 
                              icon={Mic} color="pink" 
                              title="Voice Detection" 
                              text="AI understands customer voice messages and replies accurately." 
                          />
                          <FeatureRow 
                              icon={ImageIcon} color="cyan" 
                              title="Auto Media Response" 
                              text="Detects product photos or inquiries and sends full details + price." 
                          />
                          <FeatureRow 
                              icon={ShieldCheck} color="emerald" 
                              title="100% Tested Accuracy" 
                              text="Proven to work perfectly on real Facebook pages." 
                          />
                          <FeatureRow 
                              icon={Clock} color="indigo" 
                              title="24/7 Active System" 
                              text="Works nonstop day and night without interruption." 
                          />
                      </div>
                  </div>
              </div>

              {/* Feature Block 2: Comment System */}
              <div className="relative">
                  <div className="relative z-10 bg-[#0f172a]/50 border border-white/5 p-10 backdrop-blur-xl hover:border-brand-lime/30 transition-colors rounded-[40px]">
                      <h2 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
                          <span className="p-2 bg-brand-lime text-black rounded-lg shadow-lg"><MessageSquare className="w-6 h-6"/></span>
                          Engagement Matrix
                      </h2>

                      <div className="space-y-8">
                           <div className="flex gap-6 items-start border-b border-white/5 pb-8">
                               <div className="w-12 h-12 bg-brand-lime/10 flex items-center justify-center text-brand-lime shrink-0 rounded-2xl">
                                   <ThumbsUp className="w-6 h-6" />
                               </div>
                               <div>
                                   <h3 className="font-bold text-white text-xl">Instant Auto-Like</h3>
                                   <p className="text-slate-400 text-sm mt-2 leading-relaxed">Instantly auto-likes customer comments to boost engagement metrics.</p>
                               </div>
                           </div>

                           <div className="flex gap-6 items-start border-b border-white/5 pb-8">
                               <div className="w-12 h-12 bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0 rounded-2xl">
                                   <Send className="w-6 h-6" />
                               </div>
                               <div>
                                   <h3 className="font-bold text-white text-xl">Smart Inbox Delivery</h3>
                                   <p className="text-slate-400 text-sm mt-2 leading-relaxed">If someone comments "price" or "details", they automatically receive full info in their inbox.</p>
                               </div>
                           </div>

                           <div className="flex gap-6 items-start">
                               <div className="w-12 h-12 bg-purple-500/10 flex items-center justify-center text-purple-500 shrink-0 rounded-2xl">
                                   {/* CUSTOM LOGO FOR BOT AGENT */}
                                   <SalesmanLogo className="w-8 h-8 text-purple-500" />
                               </div>
                               <div>
                                   <h3 className="font-bold text-white text-xl">Public Reply Agent</h3>
                                   <p className="text-slate-400 text-sm mt-2 leading-relaxed">Every comment gets an instant smart public reply to maintain activity.</p>
                               </div>
                           </div>
                      </div>
                  </div>
              </div>
          </div>
      </section>

      {/* --- PROFESSIONAL MEGA FOOTER --- */}
      <footer className="pt-20 pb-10 border-t border-white/5 bg-[#0f172a]/40 backdrop-blur-xl">
          <div className="max-w-[1600px] mx-auto px-6">
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
                  
                  {/* Brand Column */}
                  <div className="md:col-span-1 space-y-6">
                      <div className="flex items-center gap-3">
                          <SalesmanLogo className="w-10 h-10" />
                          <span className="font-bold text-xl text-white tracking-tight">Salesman<span className="text-brand-purple">Chatbot</span></span>
                      </div>
                      <p className="text-slate-400 text-sm leading-relaxed">
                          Empowering e-commerce businesses with next-gen AI automation. Scale your support, boost sales, and sleep better.
                      </p>
                      <div className="flex gap-4">
                           {/* Social Placeholder Icons */}
                           <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:bg-white/10 hover:text-white transition-all cursor-pointer">
                               <Globe className="w-5 h-5"/>
                           </div>
                      </div>
                  </div>

                  {/* Links Column 1 */}
                  <div>
                      <h4 className="text-white font-bold mb-6">Platform</h4>
                      <ul className="space-y-4 text-sm text-slate-400">
                          <li><a href="#" className="hover:text-brand-purple transition-colors">Features</a></li>
                          <li><a href="#" className="hover:text-brand-purple transition-colors">Pricing</a></li>
                          <li><a href="#" className="hover:text-brand-purple transition-colors">Integrations</a></li>
                          <li><a href="#" className="hover:text-brand-purple transition-colors">API Docs</a></li>
                      </ul>
                  </div>

                  {/* Links Column 2 */}
                  <div>
                      <h4 className="text-white font-bold mb-6">Company</h4>
                      <ul className="space-y-4 text-sm text-slate-400">
                          <li><a href="#" className="hover:text-brand-purple transition-colors">About Us</a></li>
                          <li><a href="#" className="hover:text-brand-purple transition-colors">Careers</a></li>
                          <li><a href="#" className="hover:text-brand-purple transition-colors">Legal</a></li>
                          <li><a href="#" className="hover:text-brand-purple transition-colors">Contact</a></li>
                      </ul>
                  </div>

                  {/* Connect Column (Requested) */}
                  <div className="space-y-6">
                      <h4 className="text-white font-bold mb-0">Connect With Us</h4>
                      <p className="text-xs text-slate-500 mb-4">Get support or follow updates directly.</p>
                      
                      <div className="space-y-3">
                          <a 
                             href="https://www.facebook.com/profile.php?id=61581446918513" 
                             target="_blank" 
                             rel="noopener noreferrer"
                             className="flex items-center gap-3 p-3 rounded-xl bg-[#1877F2]/10 border border-[#1877F2]/20 text-[#1877F2] hover:bg-[#1877F2] hover:text-white transition-all group"
                          >
                              <FacebookLogo className="w-5 h-5" />
                              <span className="font-bold text-sm">Follow on Facebook</span>
                          </a>
                          
                          <a 
                             href="https://wa.me/message/HFI5VQMK3CU7A1" 
                             target="_blank" 
                             rel="noopener noreferrer"
                             className="flex items-center gap-3 p-3 rounded-xl bg-[#25D366]/10 border border-[#25D366]/20 text-[#25D366] hover:bg-[#25D366] hover:text-white transition-all group"
                          >
                              <WhatsAppLogo className="w-5 h-5" />
                              <span className="font-bold text-sm">Chat on WhatsApp</span>
                          </a>
                      </div>
                  </div>

              </div>

              {/* Bottom Bar */}
              <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
                  <p className="text-slate-500 text-xs">
                      &copy; 2025 Salesman Chatbot. All rights reserved.
                  </p>
                  <div className="flex items-center gap-6 text-xs font-mono text-slate-600 uppercase tracking-widest">
                      <span>Developed by Habib Ahammed</span>
                      <span className="text-slate-700">|</span>
                      <span>Automation Hub BD</span>
                  </div>
              </div>
          </div>
      </footer>

      {/* Styles for Custom Animations */}
      <style>{`
        @keyframes scan {
            0% { top: 0%; opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { top: 100%; opacity: 0; }
        }
        .preserve-3d { transform-style: preserve-3d; }
      `}</style>
    </div>
  );
};

export default LandingPage;