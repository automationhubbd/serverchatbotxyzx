
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Database, 
  LogOut, 
  Headphones, 
  User,
  Workflow, 
  Command, 
  Link2,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  ChevronDown,
  Package,
  PlusCircle,
  CreditCard,
  ShieldAlert
} from 'lucide-react';
import { auth } from "../services/firebase";

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  userProfile?: any;
  connectedPages: any[];
  activePageId: string | null;
  onPageSelect: (pageId: string) => void;
}

const SalesmanLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M50 5C25.147 5 5 22.9 5 45C5 57.5 11 68.6 20.5 76L15 95L38 82.5C41.8 83.5 45.8 84 50 84C74.853 84 95 66.1 95 44C95 21.9 74.853 5 50 5Z" stroke="url(#logoGrad)" strokeWidth="4" fill="rgba(168, 85, 247, 0.05)"/>
    <path d="M65 35C65 37.76 62.76 40 60 40C57.24 40 55 37.76 55 35C55 32.24 57.24 30 60 30C62.76 30 65 32.24 65 35ZM45 35C45 37.76 42.76 40 40 40C37.24 40 35 37.76 35 35C35 32.24 37.24 30 40 30C42.76 30 45 32.24 45 35ZM50 65L35 50H65L50 65Z" fill="url(#logoGradLight)"/>
  </svg>
);

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange, userProfile, connectedPages, activePageId, onPageSelect }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isPageDropdownOpen, setIsPageDropdownOpen] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth < 1024) setIsCollapsed(true);
      else setIsCollapsed(false);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'integration', label: 'Integration', icon: Workflow },
    { id: 'db_connect', label: 'Database Connect', icon: Link2 },
    { id: 'control', label: 'Control Page', icon: Command },
    { id: 'database', label: 'Chat History', icon: Database }, 
    { id: 'orders', label: 'Order Tracking', icon: Package },
  ];

  const bottomItems = [
    { id: 'upgrade', label: 'Credit', icon: CreditCard },
    { id: 'admin', label: 'Reseller Control', icon: ShieldAlert },
    { id: 'help', label: 'Help & Support', icon: Headphones },
  ];

  const handleLogout = () => {
    auth.signOut();
  };

  const activePageName = connectedPages.find(p => p.id === activePageId)?.name || 'Select Page';

  return (
    <div className="flex h-screen bg-background text-slate-200 overflow-hidden font-sans relative">
      
      {/* Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
           <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-brand-purple/10 rounded-full blur-[120px] animate-pulse-slow"></div>
           <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-brand-lime/5 rounded-full blur-[120px] animate-pulse-slow" style={{animationDelay: '2s'}}></div>
      </div>

      {isMobile && isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
      )}

      {/* Sidebar */}
      <aside 
        className={`
            fixed lg:relative z-50 h-full bg-[#020617]/90 backdrop-blur-xl border-r border-white/5 flex flex-col transition-all duration-300 ease-in-out
            ${isMobile ? (isMobileMenuOpen ? 'translate-x-0 w-72' : '-translate-x-full w-72') : (isCollapsed ? 'w-24' : 'w-72')}
        `}
      >
        {!isMobile && (
            <button 
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-3 top-8 w-6 h-6 bg-brand-purple rounded-full flex items-center justify-center text-white shadow-lg border-2 border-[#020617] hover:scale-110 transition-transform z-50"
            >
                {isCollapsed ? <ChevronRight className="w-3 h-3"/> : <ChevronLeft className="w-3 h-3"/>}
            </button>
        )}
        
        {isMobile && (
            <button onClick={() => setIsMobileMenuOpen(false)} className="absolute right-4 top-4 p-2 text-slate-400 hover:text-white">
                <X className="w-6 h-6" />
            </button>
        )}

        <div className={`p-6 flex items-center gap-3 border-b border-white/5 bg-white/5 ${isCollapsed && !isMobile ? 'justify-center p-4' : ''}`}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-purple to-blue-600 flex items-center justify-center shadow-lg shadow-purple-900/30 flex-shrink-0">
                <SalesmanLogo className="w-6 h-6 text-white" />
            </div>
            {(!isCollapsed || isMobile) && (
                <div>
                    <h1 className="font-bold text-white text-base leading-none">Salesman<span className="text-brand-purple">Chatbot</span></h1>
                    <p className="text-[10px] text-slate-400 font-mono tracking-widest mt-1">AUTOMATION HUB</p>
                </div>
            )}
        </div>

        {/* User Profile */}
        <div className={`p-4 border-b border-white/10 ${isCollapsed && !isMobile ? 'justify-center py-6' : 'bg-[#0f172a]/30'}`}>
           <div className={`flex items-center gap-3 ${isCollapsed && !isMobile ? 'justify-center' : ''}`}>
               <div className="w-9 h-9 rounded-full p-[1.5px] bg-gradient-to-tr from-brand-purple to-brand-lime shadow-md flex-shrink-0">
                 {userProfile?.photoURL ? (
                    <img src={userProfile.photoURL} alt="User" className="w-full h-full rounded-full object-cover" />
                 ) : (
                    <div className="w-full h-full rounded-full bg-[#0f172a] flex items-center justify-center text-white">
                        <User className="w-4 h-4" />
                    </div>
                 )}
               </div>
               {(!isCollapsed || isMobile) && (
                   <div className="overflow-hidden">
                        <h3 className="font-bold text-white text-xs truncate max-w-[120px]">{userProfile?.displayName || 'User'}</h3>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-brand-lime animate-pulse"></div>
                            <p className="text-[9px] text-slate-400 font-bold tracking-wider">ONLINE</p>
                        </div>
                   </div>
               )}
           </div>
        </div>

        {/* Context Selector */}
        {(!isCollapsed || isMobile) && (
            <div className="p-4 border-b border-white/5">
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-2 px-1 flex items-center gap-2">
                    <Command className="w-3 h-3" /> Active Context
                </p>
                <div className="relative">
                    <button 
                        onClick={() => setIsPageDropdownOpen(!isPageDropdownOpen)}
                        className="w-full bg-white/5 border border-white/10 hover:border-brand-purple/50 text-white p-3 rounded-xl flex items-center justify-between transition-all group"
                    >
                        <span className="truncate text-sm font-medium pr-2 group-hover:text-brand-purple transition-colors">
                            {activePageName}
                        </span>
                        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isPageDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isPageDropdownOpen && (
                        <div className="absolute top-full left-0 w-full mt-2 bg-[#0f172a] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 max-h-56 overflow-y-auto custom-scrollbar">
                            <div className="max-h-40 overflow-y-auto custom-scrollbar">
                                {connectedPages.length === 0 ? (
                                    <div className="p-3 text-xs text-slate-500 text-center">No pages connected.</div>
                                ) : (
                                    connectedPages.filter(p => p.platform === 'facebook').map(page => (
                                        <button
                                            key={page.id}
                                            onClick={() => { onPageSelect(page.id); setIsPageDropdownOpen(false); }}
                                            className={`w-full text-left px-4 py-3 text-sm hover:bg-brand-purple/20 transition-colors border-b border-white/5 last:border-0 ${activePageId === page.id ? 'text-brand-lime bg-brand-lime/5' : 'text-slate-300'}`}
                                        >
                                            {page.name}
                                        </button>
                                    ))
                                )}
                            </div>
                            <button 
                                onClick={() => { onTabChange('db_connect'); setIsPageDropdownOpen(false); }}
                                className="w-full flex items-center gap-2 px-4 py-3 bg-[#020617]/50 hover:bg-white/5 text-xs font-bold text-brand-purple border-t border-white/10 transition-colors"
                            >
                                <PlusCircle className="w-3 h-3" /> Find / Add Manually
                            </button>
                        </div>
                    )}
                </div>
            </div>
        )}

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-2 custom-scrollbar">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { onTabChange(item.id); setIsMobileMenuOpen(false); }}
              title={isCollapsed ? item.label : ''}
              className={`
                w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden
                ${isCollapsed && !isMobile ? 'justify-center px-2' : ''}
                ${activeTab === item.id
                  ? 'bg-gradient-to-r from-brand-purple/20 to-transparent text-white border border-brand-purple/30 shadow-[0_0_15px_rgba(168,85,247,0.15)]'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }
              `}
            >
              {activeTab === item.id && (
                  <div className="absolute left-0 top-2 bottom-2 w-1 rounded-full bg-brand-lime shadow-[0_0_10px_#bef264]"></div>
              )}
              <item.icon className={`w-5 h-5 flex-shrink-0 transition-transform duration-300 ${activeTab === item.id ? 'text-brand-lime scale-110' : 'text-slate-500 group-hover:text-brand-purple group-hover:scale-110'}`} />
              {(!isCollapsed || isMobile) && (
                  <span className="text-sm font-medium relative z-10 whitespace-nowrap animate-in fade-in slide-in-from-left-2">{item.label}</span>
              )}
            </button>
          ))}
          
          <div className="pt-4 mt-4 border-t border-white/5 space-y-2">
            {bottomItems.map((item) => (
                <button
                key={item.id}
                onClick={() => { onTabChange(item.id); setIsMobileMenuOpen(false); }}
                title={isCollapsed ? item.label : ''}
                className={`
                    w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group
                    ${isCollapsed && !isMobile ? 'justify-center px-2' : ''}
                    ${activeTab === item.id ? 'text-brand-lime bg-white/5' : 'text-slate-500 hover:bg-white/5 hover:text-white'}
                `}
                >
                    <item.icon className={`w-5 h-5 flex-shrink-0 ${activeTab === item.id ? 'text-brand-lime' : 'text-slate-600 group-hover:text-white'}`} />
                    {(!isCollapsed || isMobile) && (
                        <span className="text-sm font-medium whitespace-nowrap animate-in fade-in slide-in-from-left-2">{item.label}</span>
                    )}
                </button>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-white/5">
            <button 
                onClick={handleLogout}
                className={`w-full flex items-center gap-3 bg-white/5 hover:bg-red-500/10 text-white py-3 rounded-xl transition-all border border-white/5 group ${isCollapsed && !isMobile ? 'justify-center' : 'justify-center'}`}
            >
                <LogOut className="w-5 h-5 text-slate-400 group-hover:text-red-400 transition-colors" />
                {(!isCollapsed || isMobile) && <span className="text-sm font-medium">Sign Out</span>}
            </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-full min-w-0">
          {isMobile && (
              <header className="h-16 border-b border-white/5 flex items-center justify-between px-4 bg-[#020617]/80 backdrop-blur-md sticky top-0 z-30">
                  <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-brand-purple flex items-center justify-center">
                          <SalesmanLogo className="w-5 h-5 text-white" />
                      </div>
                      <span className="font-bold text-white">Salesman<span className="text-brand-purple">Chatbot</span></span>
                  </div>
                  <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-white">
                      <Menu className="w-6 h-6" />
                  </button>
              </header>
          )}

          <main className="flex-1 overflow-auto relative p-4 lg:p-10 z-10 custom-scrollbar">
            {children}
          </main>
      </div>
    </div>
  );
};

export default Layout;
