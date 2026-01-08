import React, { useState, useEffect } from 'react';
import { 
  auth, 
  googleProvider, 
  facebookProvider, 
  signInWithPopup, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  updateProfile,
  sendEmailVerification
} from "../services/firebase";
import { 
  ArrowRight, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  Loader2, 
  AlertCircle,
  Chrome,
  Facebook,
  CheckCircle
} from 'lucide-react';

// Salesman Logo Component (Duplicated for portability)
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

interface LoginPageProps {
    defaultRegister?: boolean;
}

const LoginPage: React.FC<LoginPageProps> = ({ defaultRegister = false }) => {
  const [isRegister, setIsRegister] = useState(defaultRegister);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    phone: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isRegister) {
        // --- REGISTRATION FLOW ---
        
        // 1. Validation
        if (!formData.name || !formData.phone) {
            throw new Error("Full Name and Phone Number are required.");
        }
        if (formData.password !== formData.confirmPassword) {
            throw new Error("Passwords do not match.");
        }
        if (formData.password.length < 6) {
            throw new Error("Password must be at least 6 characters.");
        }

        // 2. Create User
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        
        // 3. Update Profile Name
        await updateProfile(userCredential.user, {
            displayName: formData.name
        });

        // 4. Send Verification Email
        await sendEmailVerification(userCredential.user);
        
        // Note: The App.tsx will automatically detect the user state change
        // and redirect them to the "Verify Email" page because !emailVerified
      } else {
        // --- LOGIN FLOW ---
        await signInWithEmailAndPassword(auth, formData.email, formData.password);
      }
    } catch (err: any) {
      console.error(err);
      let msg = err.message
        .replace('Firebase:', '')
        .replace('auth/', '')
        .replace(/\(.*\)/, ''); // Remove error codes in parens
      
      // Clean up common error messages
      if (msg.includes('invalid-credential')) msg = "Incorrect email or password.";
      if (msg.includes('email-already-in-use')) msg = "This email is already registered.";
      
      setError(msg.trim());
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: any) => {
    setLoading(true);
    setError('');
    try {
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-brand-purple/10 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px]"></div>
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
      </div>

      <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in duration-500">
        
        {/* Logo Header */}
        <div className="text-center mb-8">
            {/* Custom SVG Logo */}
            <div className="w-16 h-16 mx-auto bg-gradient-to-tr from-brand-purple to-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-purple-900/40 mb-4 transform rotate-3 hover:rotate-6 transition-transform p-3">
                <SalesmanLogo className="w-full h-full text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Salesman<span className="text-brand-purple">Chatbot</span></h1>
            <p className="text-slate-400 mt-2">Welcome to your automation command center.</p>
        </div>

        {/* Auth Card */}
        <div className="glass-card bg-[#0f172a]/60 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl">
            
            {/* Toggle Tabs */}
            <div className="flex bg-white/5 p-1 rounded-xl mb-6">
                <button 
                    onClick={() => { setIsRegister(false); setError(''); }}
                    className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${!isRegister ? 'bg-white/10 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    Sign In
                </button>
                <button 
                    onClick={() => { setIsRegister(true); setError(''); }}
                    className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${isRegister ? 'bg-brand-purple text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    Create Account
                </button>
            </div>

            {error && (
                <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-sm text-red-400">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span className="capitalize">{error}</span>
                </div>
            )}

            <form onSubmit={handleAuthAction} className="space-y-4">
                
                {isRegister && (
                    <div className="grid grid-cols-2 gap-4">
                        <div className="relative">
                            <User className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                            <input 
                                name="name"
                                placeholder="Full Name"
                                value={formData.name}
                                onChange={handleChange}
                                className="w-full bg-[#020617]/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-brand-purple focus:outline-none transition-all placeholder-slate-600 text-sm"
                                required={isRegister}
                            />
                        </div>
                        <div className="relative">
                            <Phone className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                            <input 
                                name="phone"
                                placeholder="Phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className="w-full bg-[#020617]/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-brand-purple focus:outline-none transition-all placeholder-slate-600 text-sm"
                                required={isRegister}
                            />
                        </div>
                    </div>
                )}

                <div className="relative">
                    <Mail className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                    <input 
                        name="email"
                        type="email"
                        placeholder="Email Address"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full bg-[#020617]/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-brand-purple focus:outline-none transition-all placeholder-slate-600"
                        required
                    />
                </div>

                <div className="relative">
                    <Lock className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                    <input 
                        name="password"
                        type="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full bg-[#020617]/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-brand-purple focus:outline-none transition-all placeholder-slate-600"
                        required
                    />
                </div>

                {isRegister && (
                    <div className="relative">
                        <Lock className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                        <input 
                            name="confirmPassword"
                            type="password"
                            placeholder="Confirm Password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            className="w-full bg-[#020617]/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-brand-purple focus:outline-none transition-all placeholder-slate-600"
                            required={isRegister}
                        />
                    </div>
                )}

                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-brand-purple to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-purple-900/40 transition-all active:scale-95 flex items-center justify-center gap-2 mt-2"
                >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isRegister ? 'Create Account' : 'Sign In')}
                    {!loading && <ArrowRight className="w-4 h-4" />}
                </button>
            </form>

            <div className="relative my-8">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-[#0f172a] px-2 text-slate-500">Or continue with</span></div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <button 
                    onClick={() => handleSocialLogin(googleProvider)}
                    className="flex items-center justify-center gap-2 py-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 transition-all group"
                >
                    <Chrome className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
                    <span className="text-sm font-bold text-slate-400 group-hover:text-white">Google</span>
                </button>
                <button 
                    onClick={() => handleSocialLogin(facebookProvider)}
                    className="flex items-center justify-center gap-2 py-3 bg-[#1877F2]/10 hover:bg-[#1877F2] rounded-xl border border-[#1877F2]/20 transition-all group"
                >
                    <Facebook className="w-5 h-5 text-[#1877F2] group-hover:text-white transition-colors" />
                    <span className="text-sm font-bold text-[#1877F2] group-hover:text-white">Facebook</span>
                </button>
            </div>

        </div>
        
        <p className="text-center text-slate-500 text-sm mt-8">
            {isRegister ? "Already have an account?" : "Don't have an account yet?"} 
            <button onClick={() => { setIsRegister(!isRegister); setError(''); }} className="ml-2 text-brand-purple font-bold hover:underline">
                {isRegister ? "Sign In" : "Register Now"}
            </button>
        </p>

      </div>
    </div>
  );
};

export default LoginPage;