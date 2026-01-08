
import React, { useState } from 'react';
import { Headphones, ExternalLink, MessageCircle, AlertCircle } from 'lucide-react';

const SalesmanLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M50 5C25.147 5 5 22.9 5 45C5 57.5 11 68.6 20.5 76L15 95L38 82.5C41.8 83.5 45.8 84 50 84C74.853 84 95 66.1 95 44C95 21.9 74.853 5 50 5Z" stroke="url(#logoGrad)" strokeWidth="4" fill="rgba(168, 85, 247, 0.05)"/>
    <path d="M65 35C65 37.76 62.76 40 60 40C57.24 40 55 37.76 55 35C55 32.24 57.24 30 60 30C62.76 30 65 32.24 65 35ZM45 35C45 37.76 42.76 40 40 40C37.24 40 35 37.76 35 35C35 32.24 37.24 30 40 30C42.76 30 45 32.24 45 35ZM50 65L35 50H65L50 65Z" fill="url(#logoGradLight)"/>
  </svg>
);

const HelpSupport: React.FC = () => {
  const [showChatbotModal, setShowChatbotModal] = useState(false);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Help & Support</h2>
        <p className="text-slate-400">Get assistance or request custom development.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Support Card */}
        <div className="glass-card rounded-3xl p-8 border border-white/5 hover:border-blue-500/30 transition-all">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center mb-4">
                <Headphones className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Contact Support</h3>
            <p className="text-slate-400 text-sm mb-6">Having issues? Our team is available 24/7 to help you resolve any problems.</p>
            <a href="https://wa.me/message/HFI5VQMK3CU7A1" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 font-bold text-sm">
                Chat on WhatsApp <ExternalLink className="w-4 h-4" />
            </a>
        </div>

        {/* Custom Chatbot Card */}
        <div className="glass-card rounded-3xl p-8 border border-cyan-500/20 bg-cyan-500/5 hover:bg-cyan-500/10 transition-all relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/20 rounded-full blur-[40px] -mr-10 -mt-10 group-hover:bg-cyan-500/30 transition-all"></div>
            
            <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-4 p-2">
                    <SalesmanLogo className="w-full h-full text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Make a Custom Chatbot</h3>
                <p className="text-slate-400 text-sm mb-6">Need specific logic? We can build a tailored AI agent just for your business needs.</p>
                <button 
                    onClick={() => setShowChatbotModal(true)}
                    className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl shadow-lg shadow-cyan-900/40 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                    Request Custom Bot <MessageCircle className="w-4 h-4" />
                </button>
            </div>
        </div>
      </div>

      {showChatbotModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020617]/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="glass-card max-w-md w-full p-8 rounded-3xl border border-white/10 shadow-2xl relative animate-in zoom-in-95 duration-200">
                <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 flex items-center justify-center text-cyan-400 border border-cyan-500/30 mb-6 mx-auto p-3">
                    <SalesmanLogo className="w-full h-full text-cyan-400" />
                </div>
                
                <h3 className="text-2xl font-bold text-white text-center mb-2">Custom Solution</h3>
                <p className="text-slate-400 text-center mb-8 leading-relaxed">
                    You are about to be redirected to <span className="text-green-400 font-bold">WhatsApp</span> to discuss a custom chatbot architecture with our developers.
                </p>
                
                <div className="grid grid-cols-2 gap-4">
                    <button 
                        onClick={() => setShowChatbotModal(false)}
                        className="py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-medium transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={() => {
                            window.open('https://wa.me/message/HFI5VQMK3CU7A1', '_blank');
                            setShowChatbotModal(false);
                        }}
                        className="py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white font-bold shadow-lg shadow-cyan-900/20 transition-all flex items-center justify-center gap-2"
                    >
                        Confirm <ExternalLink className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default HelpSupport;
