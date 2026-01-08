
import React, { useState, useEffect } from 'react';
import { supabaseService } from '../services/supabaseService';
import { 
  Link2, 
  CheckCircle, 
  Copy, 
  Loader2, 
  Key,
  Search,
  PlusCircle,
  X,
  Eye,
  Zap,
  CreditCard,
  Tag,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';
import { useSnackbar } from './Snackbar';

interface ConnectedPage {
    name: string;
    id: string;
    access_token: string;
    platform: 'facebook' | 'instagram' | 'whatsapp';
    connected_at: string;
    webhooks_active?: boolean;
    subscription_active?: boolean;
}

interface DatabaseConnectProps {
    connectedPages: ConnectedPage[];
    onAddPage: (page: ConnectedPage) => void;
    onPageSelect: (pageId: string) => void;
    onPurchaseSubscription: (pageId: string, plan: string, cost: number) => Promise<{success: boolean, error?: string}>;
    onRedirectToCredit: () => void;
}

interface DatabaseConnection {
    pageId: string;
    foundId: string;
    status: string;
    expiry?: string;
}

const DatabaseConnect: React.FC<DatabaseConnectProps> = ({ connectedPages, onAddPage, onPageSelect, onPurchaseSubscription, onRedirectToCredit }) => {
  const { showSnackbar } = useSnackbar();
  const [dbConnections, setDbConnections] = useState<DatabaseConnection[]>([]);
  const [loading, setLoading] = useState(true); // Start true to prevent flash
  const [processingId, setProcessingId] = useState<string | null>(null);

  const [searchId, setSearchId] = useState('');
  const [searchResult, setSearchResult] = useState<any>(null);
  const [searching, setSearching] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({});

  const [showPlanModal, setShowPlanModal] = useState(false);
  const [activePageForPlan, setActivePageForPlan] = useState<string | null>(null);
  const [targetPageObj, setTargetPageObj] = useState<ConnectedPage | null>(null);
  
  const [selectedPlan, setSelectedPlan] = useState<'trial' | 'monthly' | 'bimonthly' | 'yearly' | null>(null);
  const [purchasing, setPurchasing] = useState(false);

  const [promoCode, setPromoCode] = useState('');
  const [redeemedPromoCode, setRedeemedPromoCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [checkingPromo, setCheckingPromo] = useState(false);

  // Fetch connections immediately on mount and when pages change
  useEffect(() => {
      fetchExistingConnections();
  }, [connectedPages]); 

  const fetchExistingConnections = async () => {
      setLoading(true);
      const { data, error } = await supabaseService.getConnectedPagesFromDb();
      if (data && !error) {
          const mapped = data.map((row: any) => ({
              pageId: String(row.page_id).trim(), // Normalize ID to string
              foundId: row.found_id,
              status: row.subscription_status,
              expiry: row.subscription_expiry
          }));
          setDbConnections(mapped);
      }
      setLoading(false);
  };

  const handleConnectClick = (page: ConnectedPage) => {
      // Double check before opening modal to prevent duplicate connection attempts
      const exists = dbConnections.find(c => String(c.pageId) === String(page.id));
      if (exists) {
          showSnackbar('Page is already connected. Refreshing...', 'info');
          fetchExistingConnections();
          return;
      }

      setTargetPageObj(page);
      setActivePageForPlan(page.id);
      setShowPlanModal(true);
  };

  const handleManualSearch = async () => {
      if (!searchId.trim()) return;
      setSearching(true);
      setSearchResult(null);
      setShowConfirm(false);
      const { data } = await supabaseService.getConnectionByCredential(searchId.trim());
      if (data) {
          setSearchResult(data);
          showSnackbar('Found connection!', 'success');
      } else {
          showSnackbar("No connection found.", 'error');
      }
      setSearching(false);
  };

  const initiateAddPage = () => {
      if (!searchResult) return;
      if (connectedPages.find(p => p.id === searchResult.page_id)) {
          onPageSelect(searchResult.page_id);
          setSearchResult(null);
          setSearchId('');
          return;
      }
      setShowConfirm(true);
  };

  const confirmAddPage = () => {
      if (searchResult) {
          const newPage: ConnectedPage = {
              name: searchResult.name,
              id: searchResult.page_id,
              access_token: searchResult.page_access_token || 'manual_token_placeholder',
              platform: 'facebook',
              connected_at: new Date().toLocaleString(),
              webhooks_active: true
          };
          onAddPage(newPage);
          onPageSelect(newPage.id);
          setShowConfirm(false);
          setSearchResult(null);
          setSearchId('');
          fetchExistingConnections(); 
          showSnackbar('Page added to context', 'success');
      }
  };

  const toggleKeyVisibility = (pageId: string) => {
      setVisibleKeys(prev => ({ ...prev, [pageId]: !prev[pageId] }));
  };

  const plans = {
      trial: { name: '3 Days', price: 300, original: 350, features: ['Unlimited Messages', '10 req/min limit'] },
      monthly: { name: '30 Days', price: 2000, original: 2500, features: ['Unlimited Messages', '30 req/min limit'] },
      bimonthly: { name: '60 Days', price: 4000, original: 5000, features: ['Unlimited Messages', '60 req/min limit'] },
      yearly: { name: '1 Year', price: 7500, original: 30000, features: ['Unlimited Messages', '100 req/min limit'] }
  };

  const handleApplyPromo = async () => {
      if(!promoCode) return;
      setCheckingPromo(true);
      const { success, type, amount, error } = await supabaseService.redeemReferralCode(promoCode, 'check-only');
      setCheckingPromo(false);

      if (success && type === 'promo' && amount) {
          setDiscountAmount(amount);
          setRedeemedPromoCode(promoCode);
          showSnackbar(`Promo applied: ${amount}% OFF`, 'success');
      } else if (success && type !== 'promo') {
          showSnackbar("This code is for Credit Top-up only.", 'warning');
          setDiscountAmount(0);
      } else if (error) {
          showSnackbar(error, 'error');
          setDiscountAmount(0);
      }
  };

  const handlePurchase = async () => {
      if (!selectedPlan || !activePageForPlan) return;
      setPurchasing(true);
      
      const basePrice = plans[selectedPlan].price;
      const finalPrice = Math.max(0, Math.round(basePrice - (basePrice * (discountAmount / 100))));

      const purchaseResult = await onPurchaseSubscription(activePageForPlan, selectedPlan, finalPrice);
      
      if (purchaseResult.success) {
          // If we are in "Connect & Pay" mode, we must create the DB record now
          if (targetPageObj) {
              const { secretKey, error: connectError } = await supabaseService.connectPageToDatabase(targetPageObj);
              if (connectError) {
                  showSnackbar("Payment successful but DB connection failed: " + connectError, 'error');
                  setPurchasing(false);
                  return;
              }
              if (secretKey) {
                  // Manually update local state to reflect connection immediately
                  setDbConnections(prev => [...prev, { pageId: String(activePageForPlan), foundId: secretKey, status: 'active' }]);
              }
          } else {
              // Just updating subscription for existing page
              setDbConnections(prev => prev.map(c => 
                  c.pageId === String(activePageForPlan) ? { ...c, status: 'active' } : c
              ));
          }

          if (redeemedPromoCode) {
              await supabaseService.logSpending('system', 0, `Promo Code Used: ${redeemedPromoCode} by ${activePageForPlan}`);
          }
          
          setShowPlanModal(false);
          setSelectedPlan(null);
          setActivePageForPlan(null);
          setTargetPageObj(null);
          setDiscountAmount(0);
          setPromoCode('');
          setRedeemedPromoCode('');
          
          showSnackbar("Subscription Activated Successfully!", 'success');
          // Force a refetch to ensure everything is synced
          fetchExistingConnections();
      } else {
          showSnackbar(purchaseResult.error || "Purchase Failed", 'error');
          if (purchaseResult.error?.includes('Insufficient')) {
              onRedirectToCredit();
          }
      }
      setPurchasing(false);
  };

  const fbPages = connectedPages.filter(p => p.platform === 'facebook');

  const getCalculatedPrice = () => {
      if (!selectedPlan) return 0;
      const basePrice = plans[selectedPlan].price;
      const final = Math.round(basePrice - (basePrice * (discountAmount / 100)));
      return Math.max(0, final);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 relative">
      
      {/* Search Bar */}
      <div className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  placeholder="Enter Secret Key to find manually..."
                  className="w-full bg-[#0f172a]/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:border-brand-purple outline-none"
                  onKeyDown={(e) => e.key === 'Enter' && handleManualSearch()}
              />
          </div>
          <button 
              onClick={handleManualSearch}
              disabled={searching || !searchId}
              className="px-6 py-3 bg-brand-purple hover:bg-purple-600 text-white rounded-xl font-bold transition-all disabled:opacity-50"
          >
              {searching ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Search'}
          </button>
          <button 
              onClick={() => fetchExistingConnections()}
              className="px-4 py-3 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl transition-all"
              title="Refresh Connections"
          >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
      </div>

      {searchResult && (
          <div className="bg-brand-purple/10 border border-brand-purple/30 p-6 rounded-2xl animate-in fade-in slide-in-from-top-4 flex items-center justify-between">
              <div>
                  <h4 className="font-bold text-white text-lg">{searchResult.name}</h4>
                  <p className="text-slate-400 text-xs font-mono">ID: {searchResult.page_id}</p>
              </div>
              <div className="flex gap-3">
                  <button onClick={() => {onPageSelect(searchResult.page_id); setSearchId(''); setSearchResult(null);}} className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-bold">Switch Context</button>
                  {!connectedPages.find(p => p.id === searchResult.page_id) && (
                      <button onClick={initiateAddPage} className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-bold flex items-center gap-2">
                          <PlusCircle className="w-4 h-4"/> Add Page
                      </button>
                  )}
              </div>
          </div>
      )}

      {/* Subscription Modal */}
      {showPlanModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center bg-[#020617]/90 backdrop-blur-sm p-4 animate-in fade-in duration-200">
              <div className="glass-card max-w-4xl w-full p-8 rounded-3xl border border-brand-purple/30 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar">
                  <button onClick={() => setShowPlanModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white"><X className="w-6 h-6"/></button>
                  
                  <div className="text-center mb-10">
                      <h2 className="text-3xl font-bold text-white mb-2">Activate Automation</h2>
                      <p className="text-slate-400">
                          {targetPageObj ? "Create a connection and activate a plan." : "Renew or upgrade your subscription."}
                      </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                      {(Object.keys(plans) as Array<keyof typeof plans>).map((key) => {
                          const plan = plans[key];
                          const isSelected = selectedPlan === key;

                          return (
                              <div 
                                  key={key}
                                  onClick={() => setSelectedPlan(key)}
                                  className={`p-6 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between h-full ${isSelected ? 'bg-brand-purple/20 border-brand-purple shadow-lg transform scale-105' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                              >
                                  <div>
                                      <h3 className="font-bold text-white mb-2">{plan.name}</h3>
                                      <div className="text-2xl font-black text-white mb-1">
                                          ৳{plan.price.toLocaleString()}
                                      </div>
                                      <div className="text-xs text-slate-500 line-through mb-4">
                                          ৳{plan.original.toLocaleString()}
                                      </div>
                                      <ul className="space-y-2 mb-6">
                                          {plan.features.map((f, i) => (
                                              <li key={i} className="text-xs text-slate-400 flex items-start gap-2">
                                                  <CheckCircle className="w-3 h-3 text-brand-lime flex-shrink-0 mt-0.5"/> {f}
                                              </li>
                                          ))}
                                      </ul>
                                  </div>
                                  <div className={`w-full py-2 rounded-lg text-xs font-bold text-center ${isSelected ? 'bg-brand-purple text-white' : 'bg-white/10 text-slate-400'}`}>
                                      {isSelected ? 'Selected' : 'Choose'}
                                  </div>
                              </div>
                          );
                      })}
                  </div>

                  {/* PROMO CODE SECTION */}
                  {selectedPlan && (
                      <div className="mb-8 p-4 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-2 flex-1">
                              <Tag className="w-5 h-5 text-slate-400" />
                              <input 
                                  value={promoCode}
                                  onChange={(e) => setPromoCode(e.target.value)}
                                  placeholder="Have a promo code?"
                                  className="bg-transparent border-none outline-none text-white placeholder-slate-500 w-full"
                              />
                          </div>
                          <button 
                              onClick={handleApplyPromo}
                              disabled={!promoCode || checkingPromo || discountAmount > 0}
                              className="px-4 py-2 bg-brand-purple/20 text-brand-purple hover:bg-brand-purple hover:text-white rounded-xl text-sm font-bold transition-all disabled:opacity-50"
                          >
                              {checkingPromo ? <Loader2 className="w-4 h-4 animate-spin"/> : (discountAmount > 0 ? 'Applied' : 'Apply')}
                          </button>
                      </div>
                  )}

                  <div className="flex flex-col md:flex-row justify-between items-center pt-4 border-t border-white/10">
                      <div className="mb-4 md:mb-0">
                          <p className="text-slate-400 text-sm">Total Price</p>
                          <div className="flex items-center gap-3">
                              {discountAmount > 0 && <span className="text-lg text-slate-500 line-through">৳{selectedPlan ? plans[selectedPlan].price.toLocaleString() : 0}</span>}
                              <p className="text-3xl font-black text-white">৳{getCalculatedPrice().toLocaleString()}</p>
                          </div>
                      </div>
                      <button 
                          onClick={handlePurchase}
                          disabled={!selectedPlan || purchasing}
                          className="px-8 py-3 bg-gradient-to-r from-brand-lime to-green-600 hover:from-lime-400 hover:to-green-500 text-black font-bold rounded-xl shadow-lg transition-all flex items-center gap-2 disabled:opacity-50 w-full md:w-auto justify-center"
                      >
                          {purchasing ? <Loader2 className="w-5 h-5 animate-spin"/> : <CreditCard className="w-5 h-5"/>}
                          Pay & Activate
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* Confirmation Toast */}
      {showConfirm && (
          <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-[#020617] border border-white/10 p-4 rounded-xl shadow-2xl z-[200] flex items-center gap-6 animate-in slide-in-from-bottom-10">
              <div>
                  <p className="text-white font-bold">Add this page to your dashboard?</p>
                  <p className="text-xs text-slate-400">{searchResult?.name}</p>
              </div>
              <div className="flex gap-2">
                  <button onClick={() => setShowConfirm(false)} className="px-3 py-1.5 text-xs text-slate-400 hover:text-white">Cancel</button>
                  <button onClick={confirmAddPage} className="px-3 py-1.5 bg-brand-purple text-white text-xs font-bold rounded-lg">Confirm</button>
              </div>
          </div>
      )}

      {/* List of Pages */}
      <div className="space-y-4">
          {fbPages.map(page => {
              // Exact String comparison to avoid number/string mismatch issues
              const connection = dbConnections.find(c => String(c.pageId) === String(page.id));
              const isConnected = !!connection;
              const isVisible = visibleKeys[page.id] || false;
              
              const status = connection?.status || 'inactive';
              const isActive = status === 'active';
              const isExpired = status === 'expired';

              return (
                  <div key={page.id} className={`glass-card p-6 rounded-2xl border transition-all ${isActive ? 'border-brand-lime/30 bg-brand-lime/5' : isExpired ? 'border-red-500/30 bg-red-500/5' : 'border-white/5'}`}>
                      <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                               <div className="w-10 h-10 rounded-full bg-blue-600/20 text-blue-500 flex items-center justify-center text-lg font-bold">f</div>
                               <div>
                                   <h3 className="font-bold text-white text-base">{page.name}</h3>
                                   <p className="text-xs text-slate-500 font-mono">ID: {page.id}</p>
                               </div>
                          </div>
                          
                          {/* Status Badge */}
                          {isConnected && (
                              <div className="flex gap-2">
                                  {isActive ? (
                                      <div className="px-3 py-1 bg-brand-lime/20 text-brand-lime rounded-full text-xs font-bold border border-brand-lime/30 flex items-center gap-1 animate-pulse">
                                          <Zap className="w-3 h-3" /> Active
                                      </div>
                                  ) : isExpired ? (
                                      <div className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-xs font-bold border border-red-500/30 flex items-center gap-1">
                                          <AlertTriangle className="w-3 h-3" /> Expired
                                      </div>
                                  ) : (
                                      <div className="px-3 py-1 bg-slate-500/20 text-slate-400 rounded-full text-xs font-bold border border-slate-500/30">
                                          Inactive
                                      </div>
                                  )}
                              </div>
                          )}
                      </div>

                      {loading ? (
                          <div className="h-24 bg-white/5 rounded-xl animate-pulse"></div>
                      ) : isConnected ? (
                          <div className="space-y-4">
                              <div className="p-4 bg-[#0f172a]/80 rounded-xl border border-brand-lime/20 relative group">
                                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1 flex items-center gap-1">
                                      <Key className="w-3 h-3 text-brand-lime" /> Secret Key
                                  </p>
                                  <div className="flex items-center justify-between">
                                      <p className="text-xl font-black text-white font-mono tracking-widest">
                                          {isVisible ? connection.foundId : connection.foundId.replace(/./g, '•').slice(0, 8)} 
                                      </p>
                                      <div className="flex gap-2">
                                          <button onClick={() => toggleKeyVisibility(page.id)} className="p-2 text-slate-400 hover:text-white"><Eye className="w-4 h-4"/></button>
                                          <button onClick={() => { navigator.clipboard.writeText(connection.foundId); showSnackbar('Copied Secret Key', 'success'); }} className="p-2 text-slate-400 hover:text-white"><Copy className="w-4 h-4" /></button>
                                      </div>
                                  </div>
                              </div>

                              {/* Activate/Renew Button */}
                              {(!isActive || isExpired) && (
                                  <button 
                                      onClick={() => { setActivePageForPlan(page.id); setTargetPageObj(null); setShowPlanModal(true); }}
                                      className={`w-full py-3 ${isExpired ? 'bg-red-600 hover:bg-red-500' : 'bg-orange-500 hover:bg-orange-600'} text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2`}
                                  >
                                      <CreditCard className="w-4 h-4" /> {isExpired ? 'Renew Subscription' : 'Activate Subscription'}
                                  </button>
                              )}
                          </div>
                      ) : (
                          <button 
                              onClick={() => handleConnectClick(page)}
                              disabled={!!processingId}
                              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                          >
                              {processingId === page.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />} Connect & Subscribe
                          </button>
                      )}
                  </div>
              );
          })}
      </div>
    </div>
  );
};

export default DatabaseConnect;
