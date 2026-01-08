
import React, { useState, useEffect } from 'react';
import { supabaseService } from '../services/supabaseService';
import { Lock, Unlock, CheckCircle, XCircle, Loader2, RefreshCw, Gift, PlusCircle, Trash2, Settings, Zap, Key } from 'lucide-react';
import { useSnackbar } from './Snackbar';

const AdminControl: React.FC = () => {
    const { showSnackbar } = useSnackbar();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [key, setKey] = useState('');
    const [pas, setPas] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [activeTab, setActiveTab] = useState<'payments' | 'referrals' | 'history' | 'api'>('payments');

    // Data State
    const [payments, setPayments] = useState<any[]>([]);
    const [history, setHistory] = useState<any[]>([]);
    const [referralCodes, setReferralCodes] = useState<any[]>([]);
    const [clientPages, setClientPages] = useState<any[]>([]);
    
    // Actions State
    const [processingId, setProcessingId] = useState<string | null>(null);
    const [newCode, setNewCode] = useState({ code: '', type: 'balance', value: 0 });
    const [creatingCode, setCreatingCode] = useState(false);

    // API Config State
    const [editingPage, setEditingPage] = useState<any>(null);
    const [apiConfig, setApiConfig] = useState({ apiKey: '', model: '', provider: 'openai', pageAccessToken: '' });
    const [savingApi, setSavingApi] = useState(false);

    const AI_PROVIDERS = [
        { id: 'gemini', name: 'Google Gemini Chat Model' },
        { id: 'openai', name: 'OpenAI Chat Model' },
        { id: 'openrouter', name: 'OpenRouter Chat Model' },
        { id: 'xai', name: 'xAI Grok Chat Model' },
        { id: 'groq', name: 'Groq Chat Model' },
        { id: 'deepseek', name: 'DeepSeek Chat Model' }
    ];

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        const success = await supabaseService.adminLogin(key, pas);
        if (success) {
            setIsAuthenticated(true);
            loadAllData();
            showSnackbar('Reseller Access Granted', 'success');
        } else {
            setError('Invalid Credentials');
            showSnackbar('Access Denied', 'error');
        }
        setLoading(false);
    };

    const loadAllData = () => {
        fetchPayments();
        fetchHistory();
        fetchReferrals();
        fetchClientPages();
    }

    const fetchPayments = async () => {
        const { data } = await supabaseService.getPaymentRequests('pending');
        if (data) setPayments(data);
    };

    const fetchHistory = async () => {
        const { data } = await supabaseService.getPaymentRequests('approved');
        if (data) setHistory(data);
    };

    const fetchReferrals = async () => {
        const { data } = await supabaseService.getReferralCodes();
        if (data) setReferralCodes(data);
    };

    const fetchClientPages = async () => {
        const { data } = await supabaseService.getAllPageConnections();
        if (data) setClientPages(data);
    }

    const handleVerify = async (id: string, status: 'approved' | 'rejected') => {
        setProcessingId(id);
        const { error } = await supabaseService.verifyPayment(id, status);
        if (!error) {
            fetchPayments();
            fetchHistory();
            showSnackbar(`Payment ${status}`, status === 'approved' ? 'success' : 'error');
        } else {
            showSnackbar('Verification failed: ' + error, 'error');
        }
        setProcessingId(null);
    };

    const handleCreateReferral = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCode.code || newCode.value <= 0) return;
        setCreatingCode(true);
        
        const { error } = await supabaseService.createReferralCode(newCode.code, newCode.type as any, newCode.value);
        if (!error) {
            showSnackbar('Referral code created!', 'success');
            setNewCode({ code: '', type: 'balance', value: 0 });
            fetchReferrals();
        } else {
            showSnackbar('Failed to create: ' + error, 'error');
        }
        setCreatingCode(false);
    };

    const handleDeleteReferral = async (id: number) => {
        if (!confirm("Delete this code?")) return;
        const { error } = await supabaseService.deleteReferralCode(id);
        if (!error) {
            showSnackbar('Code deleted', 'success');
            fetchReferrals();
        } else {
            showSnackbar('Delete failed', 'error');
        }
    };

    const openApiEditor = (page: any) => {
        setEditingPage(page);
        setApiConfig({
            apiKey: page.api_key || '',
            model: page.chat_model || '',
            provider: page.ai || 'openai',
            pageAccessToken: page.page_access_token || ''
        });
    };

    const handleSaveApiConfig = async () => {
        if (!editingPage) return;
        setSavingApi(true);
        const { error } = await supabaseService.updatePageApiConfig(
            editingPage.page_id, 
            apiConfig.apiKey, 
            apiConfig.model, 
            apiConfig.provider,
            apiConfig.pageAccessToken
        );
        setSavingApi(false);
        if (!error) {
            showSnackbar('API Configuration Updated', 'success');
            setEditingPage(null);
            fetchClientPages();
        } else {
            showSnackbar('Update Failed: ' + error, 'error');
        }
    };

    const handleDeletePage = async (pageId: string) => {
        if (!confirm("⚠️ Are you sure you want to delete this page connection? This cannot be undone.")) return;
        if (!confirm("Double check: This will remove the page from the user's dashboard.")) return;
        
        const { error } = await supabaseService.deletePageConnection(pageId);
        if (!error) {
            showSnackbar('Page Connection Deleted', 'success');
            fetchClientPages();
        } else {
            showSnackbar('Delete Failed: ' + error, 'error');
        }
    };

    if (!isAuthenticated) {
        return (
            <div className="flex flex-col items-center justify-center h-[70vh]">
                <div className="glass-card p-8 rounded-3xl border border-red-500/20 w-full max-w-md text-center">
                    <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Lock className="w-8 h-8 text-red-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-6">Reseller Control</h2>
                    <form onSubmit={handleLogin} className="space-y-4">
                        <input 
                            type="text" 
                            placeholder="Reseller Key" 
                            value={key}
                            onChange={(e) => setKey(e.target.value)}
                            className="w-full bg-[#020617] border border-white/10 rounded-xl p-3 text-white focus:border-red-500 outline-none"
                        />
                        <input 
                            type="password" 
                            placeholder="Password" 
                            value={pas}
                            onChange={(e) => setPas(e.target.value)}
                            className="w-full bg-[#020617] border border-white/10 rounded-xl p-3 text-white focus:border-red-500 outline-none"
                        />
                        {error && <p className="text-red-400 text-sm">{error}</p>}
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Unlock className="w-4 h-4" />} Access Panel
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2">Reseller Control</h2>
                    <p className="text-slate-400">Manage payments, coupons, and API connections.</p>
                </div>
                <button onClick={loadAllData} className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                    <RefreshCw className="w-5 h-5 text-white" />
                </button>
            </div>

            {/* Tab Switcher */}
            <div className="flex gap-4 border-b border-white/5 pb-4 mb-6 overflow-x-auto">
                <button onClick={() => setActiveTab('payments')} className={`px-6 py-2 rounded-lg font-bold text-sm whitespace-nowrap ${activeTab === 'payments' ? 'bg-brand-purple text-white' : 'text-slate-400 hover:text-white'}`}>Payment Requests</button>
                <button onClick={() => setActiveTab('history')} className={`px-6 py-2 rounded-lg font-bold text-sm whitespace-nowrap ${activeTab === 'history' ? 'bg-brand-purple text-white' : 'text-slate-400 hover:text-white'}`}>Buying History</button>
                <button onClick={() => setActiveTab('referrals')} className={`px-6 py-2 rounded-lg font-bold text-sm whitespace-nowrap ${activeTab === 'referrals' ? 'bg-brand-purple text-white' : 'text-slate-400 hover:text-white'}`}>Referral Codes</button>
                <button onClick={() => setActiveTab('api')} className={`px-6 py-2 rounded-lg font-bold text-sm whitespace-nowrap ${activeTab === 'api' ? 'bg-brand-lime text-black' : 'text-slate-400 hover:text-white'}`}>API Control</button>
            </div>

            {/* --- PAYMENTS TABS --- */}
            {(activeTab === 'payments' || activeTab === 'history') && (
                <div className="glass-card rounded-3xl overflow-hidden border border-white/5 overflow-x-auto">
                    <table className="w-full text-left min-w-[800px]">
                        <thead className="bg-white/5 border-b border-white/5 text-xs uppercase text-slate-400">
                            <tr>
                                <th className="p-4">Date</th>
                                <th className="p-4">User Email</th>
                                <th className="p-4">Method & Details</th>
                                <th className="p-4">Amount</th>
                                <th className="p-4">Sender No.</th>
                                <th className="p-4">{activeTab === 'payments' ? 'TrxID' : 'Status'}</th>
                                {activeTab === 'payments' && <th className="p-4 text-right">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {(activeTab === 'payments' ? payments : history).length === 0 ? (
                                <tr><td colSpan={7} className="p-8 text-center text-slate-500">No records found.</td></tr>
                            ) : (
                                (activeTab === 'payments' ? payments : history).map((payment) => (
                                    <tr key={payment.id} className="hover:bg-white/5 transition-colors">
                                        <td className="p-4 text-sm text-slate-400">{new Date(payment.created_at).toLocaleDateString()}</td>
                                        <td className="p-4 text-sm text-white font-medium max-w-[150px] truncate" title={payment.user_email}>{payment.user_email}</td>
                                        <td className="p-4 text-xs text-slate-300">{payment.method}</td>
                                        <td className="p-4 text-lg font-mono font-bold text-white">৳{payment.amount}</td>
                                        <td className="p-4 text-sm text-brand-lime font-mono">{payment.sender_number}</td>
                                        <td className="p-4 text-sm text-white font-mono">
                                            {activeTab === 'payments' ? payment.trx_id : (
                                                <span className="px-2 py-1 rounded text-xs font-bold bg-green-500/20 text-green-400 border border-green-500/20">Approved</span>
                                            )}
                                        </td>
                                        {activeTab === 'payments' && (
                                            <td className="p-4 text-right flex justify-end gap-2">
                                                <button onClick={() => handleVerify(payment.id, 'approved')} className="p-2 bg-green-500/20 text-green-400 hover:bg-green-500 hover:text-white rounded-lg"><CheckCircle className="w-5 h-5" /></button>
                                                <button onClick={() => handleVerify(payment.id, 'rejected')} className="p-2 bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-lg"><XCircle className="w-5 h-5" /></button>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* --- API CONTROL TAB --- */}
            {activeTab === 'api' && (
                <div className="glass-card rounded-3xl overflow-hidden border border-brand-lime/20 overflow-x-auto">
                    <table className="w-full text-left min-w-[900px]">
                        <thead className="bg-brand-lime/10 border-b border-brand-lime/20 text-xs uppercase text-brand-lime">
                            <tr>
                                <th className="p-4">Page Name</th>
                                <th className="p-4">Page ID</th>
                                <th className="p-4">Plan & Expiry</th>
                                <th className="p-4">AI Config</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {clientPages.length === 0 ? (
                                <tr><td colSpan={5} className="p-8 text-center text-slate-500">No client pages found.</td></tr>
                            ) : (
                                clientPages.map((page) => (
                                    <tr key={page.page_id} className="hover:bg-white/5 transition-colors">
                                        <td className="p-4 text-white font-bold">{page.name}</td>
                                        <td className="p-4 text-xs font-mono text-slate-400">{page.page_id}</td>
                                        <td className="p-4">
                                            <div className="text-xs text-white">{page.subscription_plan || 'No Plan'}</div>
                                            <div className={`text-[10px] ${page.subscription_status === 'active' ? 'text-green-400' : 'text-red-400'}`}>
                                                {page.subscription_expiry ? new Date(page.subscription_expiry).toLocaleDateString() : 'N/A'}
                                            </div>
                                        </td>
                                        <td className="p-4 text-xs">
                                            <div className="flex items-center gap-2">
                                                <span className="px-2 py-0.5 bg-white/10 rounded">{page.ai || 'OpenAI'}</span>
                                                <span className="text-slate-400">{page.chat_model || 'gpt-4o'}</span>
                                            </div>
                                            <div className="mt-1 font-mono text-[10px] text-slate-500 truncate max-w-[100px]">
                                                {page.api_key ? '••••••••' : 'No Key'}
                                            </div>
                                        </td>
                                        <td className="p-4 text-right flex justify-end gap-2">
                                            <button onClick={() => openApiEditor(page)} className="p-2 bg-brand-lime/10 text-brand-lime hover:bg-brand-lime hover:text-black rounded-lg transition-colors">
                                                <Settings className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDeletePage(page.page_id)} className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-lg transition-colors">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* --- REFERRALS TAB --- */}
            {activeTab === 'referrals' && (
                <div className="space-y-8">
                    <div className="glass-card p-6 rounded-2xl border border-white/5">
                        <form onSubmit={handleCreateReferral} className="flex flex-col md:flex-row gap-4 items-end">
                            <div className="flex-1 w-full">
                                <label className="text-xs text-slate-500 font-bold mb-1 block">Code String</label>
                                <input value={newCode.code} onChange={(e) => setNewCode({...newCode, code: e.target.value.toUpperCase()})} placeholder="e.g. SUMMER2025" className="w-full bg-[#020617]/50 border border-white/10 rounded-xl px-4 py-2 text-white outline-none font-mono" />
                            </div>
                            <div className="w-full md:w-40">
                                <label className="text-xs text-slate-500 font-bold mb-1 block">Type</label>
                                <select value={newCode.type} onChange={(e) => setNewCode({...newCode, type: e.target.value})} className="w-full bg-[#020617]/50 border border-white/10 rounded-xl px-4 py-2 text-white outline-none">
                                    <option value="balance">Add Balance</option>
                                    <option value="discount">Discount (%)</option>
                                    <option value="promo">Promo (Sub)</option>
                                </select>
                            </div>
                            <div className="w-full md:w-40">
                                <label className="text-xs text-slate-500 font-bold mb-1 block">Value</label>
                                <input type="number" value={newCode.value} onChange={(e) => setNewCode({...newCode, value: parseFloat(e.target.value)})} className="w-full bg-[#020617]/50 border border-white/10 rounded-xl px-4 py-2 text-white outline-none" />
                            </div>
                            <button type="submit" disabled={creatingCode || !newCode.code} className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold flex items-center gap-2">
                                <PlusCircle className="w-4 h-4"/> Create
                            </button>
                        </form>
                    </div>
                    
                    <div className="glass-card rounded-3xl overflow-hidden border border-white/5 overflow-x-auto">
                        <table className="w-full text-left min-w-[600px]">
                            <thead className="bg-white/5 border-b border-white/5 text-xs uppercase text-slate-400">
                                <tr>
                                    <th className="p-6">Code</th>
                                    <th className="p-6">Type</th>
                                    <th className="p-6">Value</th>
                                    <th className="p-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {referralCodes.map((rc) => (
                                    <tr key={rc.id} className="hover:bg-white/5">
                                        <td className="p-6 font-mono font-bold text-white">{rc.code}</td>
                                        <td className="p-6 text-xs uppercase">{rc.type}</td>
                                        <td className="p-6 text-white font-bold">{rc.value}</td>
                                        <td className="p-6 text-right"><button onClick={() => handleDeleteReferral(rc.id)} className="text-red-400"><Trash2 className="w-4 h-4"/></button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* --- API EDIT MODAL --- */}
            {editingPage && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020617]/90 backdrop-blur-sm p-4">
                    <div className="glass-card max-w-lg w-full p-8 rounded-3xl border border-brand-lime/30 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                            <Zap className="w-5 h-5 text-brand-lime" /> Edit API Configuration
                        </h3>
                        <p className="text-xs text-slate-400 mb-4">Editing for: <span className="text-white font-bold">{editingPage.name}</span></p>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">AI Provider</label>
                                <select 
                                    value={apiConfig.provider}
                                    onChange={(e) => setApiConfig({...apiConfig, provider: e.target.value})}
                                    className="w-full bg-[#0f172a] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-brand-lime"
                                >
                                    {AI_PROVIDERS.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Model Name</label>
                                <input 
                                    value={apiConfig.model}
                                    onChange={(e) => setApiConfig({...apiConfig, model: e.target.value})}
                                    placeholder="e.g. gpt-4-turbo"
                                    className="w-full bg-[#0f172a] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-brand-lime"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">API Key</label>
                                <input 
                                    type="text"
                                    value={apiConfig.apiKey}
                                    onChange={(e) => setApiConfig({...apiConfig, apiKey: e.target.value})}
                                    placeholder="sk-..."
                                    className="w-full bg-[#0f172a] border border-white/10 rounded-xl px-4 py-3 text-white font-mono outline-none focus:border-brand-lime"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase block mb-1 flex items-center gap-2"><Key className="w-3 h-3"/> Page Access Token</label>
                                <textarea 
                                    value={apiConfig.pageAccessToken}
                                    onChange={(e) => setApiConfig({...apiConfig, pageAccessToken: e.target.value})}
                                    placeholder="EAA..."
                                    className="w-full bg-[#0f172a] border border-white/10 rounded-xl px-4 py-3 text-white font-mono outline-none focus:border-brand-lime h-24 text-xs"
                                />
                            </div>
                        </div>

                        <div className="flex gap-4 mt-8">
                            <button onClick={() => setEditingPage(null)} className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-slate-300 font-bold rounded-xl transition-colors">Cancel</button>
                            <button 
                                onClick={handleSaveApiConfig}
                                disabled={savingApi}
                                className="flex-1 py-3 bg-brand-lime hover:bg-[#a3e635] text-black font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                            >
                                {savingApi ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Save Configuration'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminControl;
