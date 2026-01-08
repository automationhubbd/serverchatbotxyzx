
import React, { useState } from 'react';
import { auth, sendEmailVerification } from '../services/firebase';
import { Mail, RefreshCw, LogOut, CheckCircle, AlertTriangle } from 'lucide-react';

interface VerifyEmailPageProps {
    user: any;
}

const VerifyEmailPage: React.FC<VerifyEmailPageProps> = ({ user }) => {
    const [sending, setSending] = useState(false);
    const [msg, setMsg] = useState('');

    const handleResend = async () => {
        setSending(true);
        try {
            await sendEmailVerification(user);
            setMsg('Verification email sent! Please check your inbox.');
        } catch (e: any) {
            setMsg('Error: ' + e.message);
        } finally {
            setSending(false);
        }
    };

    const handleReload = () => {
        window.location.reload();
    };

    return (
        <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 relative">
             <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-brand-lime/10 rounded-full blur-[120px]"></div>
             </div>

             <div className="w-full max-w-md glass-card bg-[#0f172a]/80 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl text-center relative z-10 animate-in fade-in zoom-in duration-300">
                <div className="w-20 h-20 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-orange-500/20">
                    <Mail className="w-10 h-10 text-orange-400" />
                </div>

                <h1 className="text-2xl font-bold text-white mb-2">Verify Your Email</h1>
                <p className="text-slate-400 mb-6 leading-relaxed">
                    We've sent a verification link to <br/>
                    <span className="text-white font-bold">{user.email}</span>.
                </p>

                <div className="bg-white/5 border border-white/5 rounded-xl p-4 mb-8 text-left flex gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                    <p className="text-xs text-slate-400">
                        Please check your inbox (and spam folder). You must verify your email address to access the Salesman Chatbot Dashboard.
                    </p>
                </div>

                {msg && (
                    <div className="mb-6 p-3 bg-brand-lime/10 border border-brand-lime/20 rounded-xl text-brand-lime text-sm font-bold flex items-center justify-center gap-2">
                        <CheckCircle className="w-4 h-4" /> {msg}
                    </div>
                )}

                <div className="space-y-3">
                    <button 
                        onClick={handleReload}
                        className="w-full bg-brand-purple hover:bg-purple-600 text-white font-bold py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
                    >
                        <RefreshCw className="w-4 h-4" /> I've Verified, Reload Page
                    </button>
                    
                    <button 
                        onClick={handleResend}
                        disabled={sending}
                        className="w-full bg-white/5 hover:bg-white/10 text-white font-bold py-3 rounded-xl transition-all border border-white/10"
                    >
                        {sending ? 'Sending...' : 'Resend Email'}
                    </button>

                    <button 
                        onClick={() => auth.signOut()}
                        className="w-full text-slate-500 hover:text-red-400 py-2 text-sm font-medium transition-colors flex items-center justify-center gap-2 mt-4"
                    >
                        <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                </div>
             </div>
        </div>
    );
};

export default VerifyEmailPage;
