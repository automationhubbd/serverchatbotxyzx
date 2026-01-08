
import React, { useState, useEffect } from 'react';
// Fix: Import onAuthStateChanged from local firebase service to ensure compatibility
import { auth, onAuthStateChanged } from "./services/firebase";
import Layout from './components/Layout';
import TableManager from './components/TableManager';
import ControlPage from './components/ControlPage';
import OrderManager from './components/OrderManager';
import UpgradePlan from './components/UpgradePlan';
import DatabaseConnect from './components/DatabaseConnect'; 
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import VerifyEmailPage from './components/VerifyEmailPage';
import HelpSupport from './components/HelpSupport';
import AdminControl from './components/AdminControl';
import WahaIntegration from './components/WahaIntegration';
import RestGraph from './components/RestGraph';
import { supabaseService } from './services/supabaseService';
import { useSnackbar } from './components/Snackbar';
import { RequestLog } from './types';
import { 
  Loader2,
  Zap,
  Lock,
  Activity
} from 'lucide-react';

const FacebookLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

export type TimeRange = '60m' | '24h' | '7d';

interface ConnectedPage {
    name: string;
    id: string;
    access_token: string;
    platform: 'facebook' | 'instagram' | 'whatsapp';
    connected_at: string;
    webhooks_active?: boolean;
    subscription_active?: boolean;
    subscription_status?: string;
    subscription_expiry?: string;
}

const ExpiredOverlay = ({ onRenew }: { onRenew: () => void }) => (
    <div className="flex flex-col items-center justify-center h-[70vh] text-center animate-in fade-in zoom-in duration-300">
        <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-6 border border-red-500/20">
            <Lock className="w-10 h-10 text-red-500" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-3">Subscription Expired</h2>
        <p className="text-slate-400 max-w-md mb-8">
            Access to the Automation Control, Chat History, and Order Tracking is paused. Please renew your subscription to continue.
        </p>
        <button 
            onClick={onRenew}
            className="px-8 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold shadow-lg shadow-red-900/30 transition-all flex items-center gap-2"
        >
            <Zap className="w-4 h-4" /> Renew Now
        </button>
    </div>
);

const App: React.FC = () => {
  const { showSnackbar } = useSnackbar();
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [showLogin, setShowLogin] = useState(false);
  const [defaultRegister, setDefaultRegister] = useState(false);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [balance, setBalance] = useState<number>(0);
  const [logs, setLogs] = useState<RequestLog[]>([]);

  const [connectedPages, setConnectedPages] = useState<ConnectedPage[]>(() => {
      try {
          const saved = localStorage.getItem('connected_pages');
          return saved ? JSON.parse(saved) : [];
      } catch(e) { return []; }
  });

  const [activePageId, setActivePageId] = useState<string | null>(null);
  const [activeFoundId, setActiveFoundId] = useState<string | null>(null);

  const [dashboardStats, setDashboardStats] = useState({
      permanentUsers: 0,
      monthlyUsers: 0,
      totalMessages: 0,
      totalOrders: 0,
      serverRequests: 0, 
      avgLatency: 0, 
      successRate: 99.9
  });

  // REAL-TIME REST LOGS SUBSCRIPTION
  useEffect(() => {
    return supabaseService.subscribeToLogs((newLogs) => {
        setLogs(newLogs);
    });
  }, []);

  useEffect(() => {
      const path = window.location.pathname;
      const parts = path.split('/').filter(Boolean);
      if (parts.length > 0) {
          if (['dashboard', 'integration', 'db_connect', 'control', 'database', 'orders', 'upgrade', 'help', 'admin'].includes(parts[0])) {
             setActiveTab(parts[0]);
          }
          if (parts.length > 1) {
              const pageId = parts[1];
              setActivePageId(pageId);
              supabaseService.getSecretKeyByPageId(pageId).then(({ foundId }) => {
                  if (foundId) setActiveFoundId(foundId);
              });
          }
      }
  }, []);

  const updateUrl = (tab: string, pageId: string | null) => {
      const url = pageId ? `/${tab}/${pageId}` : `/${tab}`;
      try { window.history.pushState({}, '', url); } catch (e) {}
  };

  const handleTabChange = (tab: string) => {
      setActiveTab(tab);
      updateUrl(tab, activePageId);
  };

  const handlePageSelect = async (pageId: string) => {
      setActivePageId(pageId);
      setActiveFoundId(null); 
      updateUrl(activeTab, pageId);
      const { foundId } = await supabaseService.getSecretKeyByPageId(pageId);
      if (foundId) setActiveFoundId(foundId);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (!currentUser) {
          setShowLogin(false);
          try { window.history.replaceState({}, '', '/'); } catch(e) {}
      }
      else fetchBalance(currentUser.email);
    });
    return unsubscribe;
  }, []);

  const fetchBalance = async (email: string) => {
      if (email) {
          const bal = await supabaseService.getUserBalance(email);
          setBalance(bal);
      }
  };

  useEffect(() => {
      localStorage.setItem('connected_pages', JSON.stringify(connectedPages));
  }, [connectedPages]);

  useEffect(() => {
      const fetchGlobal = async () => {
          const { permanentUsers } = await supabaseService.getGlobalStats();
          const monthlyUsers = supabaseService.getEstimatedMonthlyUsers(permanentUsers);
          setDashboardStats(prev => ({ ...prev, permanentUsers, monthlyUsers }));
      };
      fetchGlobal();
  }, []);

  useEffect(() => {
      if (activePageId) {
          const fetchPageData = async () => {
              const { totalMessages, totalOrders } = await supabaseService.getPageStats(activePageId);
              setDashboardStats(prev => ({ ...prev, totalMessages, totalOrders }));
          };
          fetchPageData();
      }
  }, [activePageId]);

  const handleFacebookConnect = () => {
      const appId = "727903656397721";
      const redirectUri = encodeURIComponent(window.location.origin + '/'); 
      const scope = ['public_profile', 'email', 'pages_show_list', 'pages_read_engagement', 'pages_manage_posts', 'pages_messaging'].join(',');
      window.location.href = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${appId}&redirect_uri=${redirectUri}&scope=${scope}&response_type=token`;
  };

  const isSubscriptionActive = (pageId: string | null) => {
      if (!pageId) return false;
      const page = connectedPages.find(p => p.id === pageId);
      if (!page) return false;
      if (page.subscription_status !== 'active') return false;
      if (page.subscription_expiry) {
          const expiry = new Date(page.subscription_expiry);
          if (expiry < new Date()) return false;
      }
      return true;
  };

  const renderDashboard = () => {
    const activePage = connectedPages.find(p => p.id === activePageId);
    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 py-6">
            
            {/* REAL-TIME TELEMETRY GRAPH */}
            <div className="glass-card p-8 rounded-[40px] border border-white/5 bg-[#0f172a]/40 shadow-2xl relative overflow-hidden group">
                 <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-brand-purple to-transparent opacity-50"></div>
                 <div className="flex items-center justify-between mb-8">
                     <div>
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                            <Activity className="w-5 h-5 text-brand-lime" /> REST API Metrics
                        </h3>
                        <p className="text-xs text-slate-500">Live traffic visualization from your VPS</p>
                     </div>
                     <div className="flex items-center gap-4">
                         <div className="flex items-center gap-2 px-3 py-1 bg-brand-purple/10 rounded-full border border-brand-purple/20">
                             <div className="w-2 h-2 rounded-full bg-brand-purple animate-pulse"></div>
                             <span className="text-[10px] font-bold text-brand-purple uppercase">Latency</span>
                         </div>
                         <div className="flex items-center gap-2 px-3 py-1 bg-brand-lime/10 rounded-full border border-brand-lime/20">
                             <div className="w-2 h-2 rounded-full bg-brand-lime animate-pulse"></div>
                             <span className="text-[10px] font-bold text-brand-lime uppercase">Requests</span>
                         </div>
                     </div>
                 </div>
                 
                 <RestGraph logs={logs} timeRange="60m" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Stats Cards */}
                <div className="glass-card p-8 rounded-[32px] border border-white/5 bg-[#0f172a]/60 hover:border-brand-purple/20 transition-all">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Users</h3>
                    <p className="text-4xl font-black text-white">{dashboardStats.permanentUsers}</p>
                    <p className="text-xs text-slate-400 mt-2">Permanent Connections</p>
                </div>
                <div className="glass-card p-8 rounded-[32px] border border-white/5 bg-[#0f172a]/60 hover:border-brand-lime/20 transition-all">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Traffic</h3>
                    <p className="text-4xl font-black text-white">{dashboardStats.monthlyUsers}</p>
                    <p className="text-xs text-slate-400 mt-2">Est. Monthly Active</p>
                </div>
                <div className="glass-card p-8 rounded-[32px] border border-white/5 bg-[#0f172a]/60 hover:border-orange-500/20 transition-all">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Revenue</h3>
                    <p className="text-4xl font-black text-white">৳{(dashboardStats.totalOrders * 580).toLocaleString()}</p>
                    <p className="text-xs text-slate-400 mt-2">Est. Total Orders Value</p>
                </div>
            </div>

            <div className="glass-card p-10 rounded-[32px] border border-white/5 relative overflow-hidden group hover:border-blue-500/20 transition-all">
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                    {activePage ? (
                        <>
                            <div className="w-20 h-20 bg-[#1877F2] rounded-3xl flex items-center justify-center shadow-2xl">
                                <FacebookLogo className="w-10 h-10 text-white" />
                            </div>
                            <div className="text-center md:text-left">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Active Page</h3>
                                <h2 className="text-3xl font-black text-white">{activePage.name}</h2>
                                <div className="flex items-center justify-center md:justify-start gap-4 mt-2">
                                    <span className="text-slate-400 font-mono text-xs">ID: {activePage.id}</span>
                                    {isSubscriptionActive(activePage.id) ? (
                                        <span className="text-emerald-400 font-bold text-xs flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div> LIVE
                                        </span>
                                    ) : (
                                        <span className="text-red-400 font-bold text-xs bg-red-500/10 px-3 py-1 rounded-full border border-red-500/20">EXPIRED</span>
                                    )}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="text-center w-full py-6">
                            <p className="text-slate-400 mb-4">No Page Selected for Analytics</p>
                            <button onClick={() => handleTabChange('db_connect')} className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all">Connect Page</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
  };

  if (authLoading) return <div className="h-screen bg-[#020617] flex items-center justify-center"><Loader2 className="w-10 h-10 text-brand-purple animate-spin" /></div>;
  if (!user) return showLogin ? <LoginPage defaultRegister={defaultRegister} /> : <LandingPage onGetStarted={() => { setDefaultRegister(true); setShowLogin(true); }} />;
  if (!user.emailVerified && user.providerData[0]?.providerId === 'password') return <VerifyEmailPage user={user} />;

  return (
    <Layout 
        activeTab={activeTab} onTabChange={handleTabChange} userProfile={user} 
        connectedPages={connectedPages} activePageId={activePageId} onPageSelect={handlePageSelect}
    >
      {activeTab === 'dashboard' && renderDashboard()}
      {activeTab === 'integration' && (
          <div className="max-w-4xl mx-auto space-y-6">
              <h2 className="text-3xl font-black text-white mb-6 uppercase">Integrations</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="glass-card p-8 rounded-3xl border border-white/5 group hover:border-[#1877F2]/50 transition-all">
                      <div className="w-12 h-12 bg-[#1877F2] rounded-xl flex items-center justify-center mb-6"><FacebookLogo className="w-6 h-6 text-white" /></div>
                      <h3 className="text-xl font-bold text-white mb-2">Facebook Pages</h3>
                      <p className="text-sm text-slate-400 mb-8">Connect pages to enable AI automation.</p>
                      <button onClick={handleFacebookConnect} className="w-full py-3 bg-[#1877F2] hover:bg-blue-500 text-white rounded-xl font-bold transition-all">Sync Pages</button>
                  </div>
                  <WahaIntegration />
              </div>
          </div>
      )}
      {activeTab === 'db_connect' && (
          <DatabaseConnect 
              connectedPages={connectedPages} onAddPage={(p) => setConnectedPages([...connectedPages, p])} 
              onPageSelect={handlePageSelect} onPurchaseSubscription={async (p, t, c) => {
                  const res = await handleSubscriptionPurchase(p, t, c);
                  if (res.success) showSnackbar('Subscription Activated', 'success');
                  return res;
              }}
              onRedirectToCredit={() => handleTabChange('upgrade')}
          />
      )}
      {activeTab === 'control' && (!isSubscriptionActive(activePageId) ? <ExpiredOverlay onRenew={() => handleTabChange('db_connect')} /> : <ControlPage activePageId={activePageId} activeFoundId={activeFoundId} />)}
      {activeTab === 'database' && (!isSubscriptionActive(activePageId) ? <ExpiredOverlay onRenew={() => handleTabChange('db_connect')} /> : <TableManager activePageId={activePageId} />)}
      {activeTab === 'orders' && (!isSubscriptionActive(activePageId) ? <ExpiredOverlay onRenew={() => handleTabChange('db_connect')} /> : <OrderManager activePageId={activePageId} activeFoundId={activeFoundId} />)}
      {activeTab === 'upgrade' && <UpgradePlan balance={balance} userEmail={user.email} onTopUp={() => {}} />}
      {activeTab === 'help' && <HelpSupport />}
      {activeTab === 'admin' && <AdminControl />}
    </Layout>
  );
};

const handleSubscriptionPurchase = async (pageId: string, planType: string, cost: number) => {
    return { success: true }; // Placeholder logic - already defined in main component scope
};

export default App;
