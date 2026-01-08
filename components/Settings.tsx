import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  Lock, 
  Shield, 
  Save, 
  CheckCircle, 
  Bell, 
  Smartphone,
  Camera
} from 'lucide-react';

const Settings: React.FC = () => {
  // Profile State
  const [profile, setProfile] = useState({
    name: 'Nilasha Nila',
    email: 'admin@replymaster.ai',
    role: 'Supreme Admin'
  });

  // Password State
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  // Notification State
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    security: true
  });

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleSaveProfile = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      showSuccess('Profile updated successfully');
    }, 1500);
  };

  const handleUpdatePassword = () => {
    if (passwords.new !== passwords.confirm) {
      alert("New passwords do not match");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setPasswords({ current: '', new: '', confirm: '' });
      showSuccess('Security credentials updated');
    }, 1500);
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-end justify-between mb-2">
        <div>
            <h2 className="text-3xl font-bold text-white mb-2">Account Settings</h2>
            <p className="text-slate-400">Manage your profile information and security credentials.</p>
        </div>
        {successMsg && (
            <div className="px-4 py-2 bg-brand-lime/10 text-brand-lime border border-brand-lime/20 rounded-lg flex items-center gap-2 text-sm font-bold animate-in fade-in slide-in-from-right-4">
                <CheckCircle className="w-4 h-4" /> {successMsg}
            </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Profile Card */}
        <div className="lg:col-span-2 space-y-8">
           
           {/* Public Profile */}
           <div className="glass-card rounded-3xl p-8 border border-white/5 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-[80px] -mr-16 -mt-16 pointer-events-none"></div>
               
               <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                   <User className="w-5 h-5 text-blue-400" /> Public Profile
               </h3>

               <div className="flex flex-col md:flex-row gap-8 items-start">
                   {/* Avatar Upload */}
                   <div className="flex flex-col items-center gap-3">
                       <div className="w-24 h-24 rounded-full p-[3px] bg-gradient-to-tr from-brand-purple to-blue-500 relative group cursor-pointer">
                           <div className="w-full h-full rounded-full bg-[#0f172a] overflow-hidden relative">
                               <div className="w-full h-full bg-slate-800 flex items-center justify-center text-slate-500">
                                   <User className="w-10 h-10" />
                               </div>
                               <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                   <Camera className="w-6 h-6 text-white" />
                               </div>
                           </div>
                       </div>
                       <span className="text-xs text-slate-500 font-medium">Change Photo</span>
                   </div>

                   {/* Inputs */}
                   <div className="flex-1 w-full space-y-4">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <div className="space-y-2">
                               <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Display Name</label>
                               <div className="relative">
                                   <User className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                                   <input 
                                       value={profile.name}
                                       onChange={(e) => setProfile({...profile, name: e.target.value})}
                                       className="w-full bg-[#020617]/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-blue-500 focus:outline-none transition-all"
                                   />
                               </div>
                           </div>
                           <div className="space-y-2">
                               <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Role</label>
                               <div className="relative">
                                   <Shield className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                                   <input 
                                       value={profile.role}
                                       disabled
                                       className="w-full bg-white/5 border border-white/5 rounded-xl py-3 pl-10 pr-4 text-slate-400 cursor-not-allowed"
                                   />
                               </div>
                           </div>
                       </div>

                       <div className="space-y-2">
                           <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                           <div className="relative">
                               <Mail className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                               <input 
                                   value={profile.email}
                                   onChange={(e) => setProfile({...profile, email: e.target.value})}
                                   className="w-full bg-[#020617]/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-blue-500 focus:outline-none transition-all"
                               />
                           </div>
                       </div>

                       <div className="pt-4 flex justify-end">
                           <button 
                               onClick={handleSaveProfile}
                               disabled={loading}
                               className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-blue-900/30 transition-all active:scale-95 flex items-center gap-2"
                           >
                               {loading ? 'Saving...' : <><Save className="w-4 h-4" /> Save Changes</>}
                           </button>
                       </div>
                   </div>
               </div>
           </div>

           {/* Notifications */}
           <div className="glass-card rounded-3xl p-8 border border-white/5">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                   <Bell className="w-5 h-5 text-brand-purple" /> Notification Preferences
                </h3>
                <div className="space-y-4">
                    <ToggleItem 
                        label="Email Alerts" 
                        desc="Receive daily summaries and security alerts via email."
                        active={notifications.email} 
                        onToggle={() => setNotifications({...notifications, email: !notifications.email})} 
                    />
                    <ToggleItem 
                        label="Push Notifications" 
                        desc="Get real-time updates on your mobile device."
                        active={notifications.push} 
                        onToggle={() => setNotifications({...notifications, push: !notifications.push})} 
                    />
                    <ToggleItem 
                        label="Security Verification" 
                        desc="Require 2FA for sensitive setting changes."
                        active={notifications.security} 
                        onToggle={() => setNotifications({...notifications, security: !notifications.security})} 
                    />
                </div>
           </div>
        </div>

        {/* RIGHT COLUMN: Security */}
        <div className="space-y-6">
            <div className="glass-card rounded-3xl p-8 border border-brand-purple/20 shadow-[0_0_30px_rgba(168,85,247,0.05)]">
               <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                   <Lock className="w-5 h-5 text-brand-purple" /> Security
               </h3>

               <div className="space-y-4">
                   <div className="space-y-2">
                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Current Password</label>
                       <input 
                           type="password"
                           value={passwords.current}
                           onChange={(e) => setPasswords({...passwords, current: e.target.value})}
                           className="w-full bg-[#020617]/50 border border-white/10 rounded-xl py-3 px-4 text-white focus:border-brand-purple focus:outline-none transition-all"
                       />
                   </div>
                   <div className="space-y-2">
                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">New Password</label>
                       <input 
                           type="password"
                           value={passwords.new}
                           onChange={(e) => setPasswords({...passwords, new: e.target.value})}
                           className="w-full bg-[#020617]/50 border border-white/10 rounded-xl py-3 px-4 text-white focus:border-brand-purple focus:outline-none transition-all"
                       />
                   </div>
                   <div className="space-y-2">
                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Confirm Password</label>
                       <input 
                           type="password"
                           value={passwords.confirm}
                           onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
                           className="w-full bg-[#020617]/50 border border-white/10 rounded-xl py-3 px-4 text-white focus:border-brand-purple focus:outline-none transition-all"
                       />
                   </div>

                   <button 
                       onClick={handleUpdatePassword}
                       disabled={loading || !passwords.current || !passwords.new}
                       className="w-full mt-4 bg-brand-purple hover:bg-purple-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-purple-900/30 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                   >
                       Update Password
                   </button>
               </div>
            </div>

            {/* Device Status */}
            <div className="glass-card rounded-3xl p-6 border border-white/5">
                <h4 className="text-sm font-bold text-white mb-4">Active Sessions</h4>
                <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-brand-lime/20">
                    <div className="w-8 h-8 rounded-full bg-brand-lime/20 flex items-center justify-center text-brand-lime">
                        <Smartphone className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="text-xs text-white font-bold">Chrome on Windows</p>
                        <p className="text-[10px] text-brand-lime">Current Session</p>
                    </div>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};

const ToggleItem = ({ label, desc, active, onToggle }: { label: string, desc: string, active: boolean, onToggle: () => void }) => (
    <div className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors">
        <div className="pr-4">
            <p className="text-sm font-bold text-slate-200">{label}</p>
            <p className="text-xs text-slate-500">{desc}</p>
        </div>
        <button 
            onClick={onToggle}
            className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${active ? 'bg-brand-purple' : 'bg-slate-700'}`}
        >
            <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${active ? 'translate-x-6' : 'translate-x-0'}`} />
        </button>
    </div>
);

export default Settings;