
import React, { useState, useEffect } from 'react';
import { supabaseService } from '../services/supabaseService';
import { 
  Wallet, 
  CreditCard, 
  History, 
  Copy, 
  Loader2, 
  Gift
} from 'lucide-react';
import { useSnackbar } from './Snackbar';

interface UpgradePlanProps {
  balance: number;
  userEmail: string;
  onTopUp: (amount: number) => void; 
}

const UpgradePlan: React.FC<UpgradePlanProps> = ({ balance, userEmail }) => {
  const { showSnackbar } = useSnackbar();
  const [amount, setAmount] = useState<number>(300);
  const [paymentMethod, setPaymentMethod] = useState<'Bkash' | 'Nagad' | 'Rocket' | null>(null);
  const [trxId, setTrxId] = useState('');
  const [senderNumber, setSenderNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  
  // Referral State
  const [referralCode, setReferralCode] = useState('');
  const [redeemedCode, setRedeemedCode] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [discountPercent, setDiscountPercent] = useState(0);

  useEffect(() => {
      fetchHistory();
  }, []);

  const fetchHistory = async () => {
      const data = await supabaseService.getUserTransactions(userEmail);
      setTransactions(data);
  };

  const handleManualSubmit = async () => {
      if (!amount || amount < 300 || !trxId || !senderNumber || !paymentMethod) return;
      setSubmitting(true);
      
      const methodString = discountPercent > 0 
          ? `${paymentMethod} | ${discountPercent}% OFF`
          : paymentMethod;

      // Pass the Redeemed Code if one is active to ensure it is marked as used
      const { error } = await supabaseService.submitPaymentRequest(userEmail, amount, methodString, trxId, senderNumber, discountPercent > 0 ? `${discountPercent}% OFF` : undefined, redeemedCode || undefined);
      
      setSubmitting(false);
      if (error) {
          showSnackbar("Submission failed: " + error, 'error');
      } else {
          showSnackbar("Payment submitted! Pending verification.", 'success');
          setTrxId('');
          setSenderNumber('');
          setPaymentMethod(null);
          setDiscountPercent(0);
          setRedeemedCode('');
          fetchHistory();
      }
  };

  const handleRedeemCode = async () => {
      if (!referralCode) return;
      setRedeeming(true);
      const result = await supabaseService.redeemReferralCode(referralCode, userEmail);
      setRedeeming(false);
      
      if (result.success) {
          if (result.type === 'balance') {
              showSnackbar(`Code Redeemed! Added ৳${result.amount}`, 'success');
              fetchHistory(); 
              setReferralCode('');
          } else if (result.type === 'discount' && result.amount) {
              setDiscountPercent(result.amount);
              setRedeemedCode(referralCode);
              showSnackbar(`Code Redeemed! ${result.amount}% Discount Applied on Next Top-up`, 'success');
              setReferralCode('');
          } else if (result.type === 'promo') {
              showSnackbar('This is a Promo code. Please use it in the Subscription page.', 'warning');
          }
      } else {
          showSnackbar(result.error || 'Invalid Code', 'error');
      }
  };

  const payableAmount = discountPercent > 0 
      ? Math.round(amount - (amount * (discountPercent / 100))) 
      : amount;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Credit Wallet</h2>
        <p className="text-slate-400">Top up your balance manually using local payment methods.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Manual Payment Form */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Balance Display */}
          <div className="glass-card rounded-3xl p-8 relative overflow-hidden bg-gradient-to-r from-purple-900/40 to-blue-900/40 border-brand-purple/30">
             <div className="relative z-10 flex items-center justify-between">
                <div>
                   <p className="text-sm font-bold text-brand-purple uppercase tracking-widest mb-1 flex items-center gap-2">
                     <Wallet className="w-4 h-4" /> Available Credit
                   </p>
                   <h1 className="text-6xl font-black text-white font-mono tracking-tight shadow-black drop-shadow-lg">
                     ৳{balance.toLocaleString()}
                   </h1>
                </div>
                <div className="text-right">
                    <p className="text-slate-400 text-xs font-bold mb-1">Currency</p>
                    <p className="text-2xl font-bold text-white font-mono">BDT (৳)</p>
                </div>
             </div>
          </div>

          {/* Referral System */}
          <div className="glass-card rounded-2xl p-6 border border-white/5 flex items-center gap-4">
              <Gift className="w-6 h-6 text-brand-lime" />
              <div className="flex-1">
                  <input 
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value)}
                      placeholder="Enter Discount or Balance Code"
                      className="w-full bg-[#0f172a]/50 border border-white/10 rounded-xl px-4 py-2 text-white focus:border-brand-lime outline-none"
                  />
                  {discountPercent > 0 && (
                      <p className="text-xs text-brand-lime mt-1 font-bold">Active: {discountPercent}% OFF next payment</p>
                  )}
              </div>
              <button 
                  onClick={handleRedeemCode}
                  disabled={redeeming || !referralCode}
                  className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold transition-all disabled:opacity-50"
              >
                  {redeeming ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Redeem'}
              </button>
          </div>

          {/* Payment Form */}
          <div className="glass-card rounded-2xl p-8 border border-white/5">
             <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
               <CreditCard className="w-5 h-5 text-brand-lime" /> Manual Top-Up
             </h3>

             {/* Amount Selection */}
             <div className="mb-6">
                 <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Top-up Credit Amount (Min ৳300)</label>
                 <div className="relative">
                     <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">৳</span>
                     <input 
                        type="number" 
                        min="300"
                        value={amount}
                        onChange={(e) => setAmount(parseFloat(e.target.value))}
                        className="w-full bg-[#020617]/50 border border-white/10 focus:border-brand-lime rounded-xl py-3 pl-8 pr-4 text-white font-mono font-bold text-lg"
                     />
                 </div>
             </div>

             {/* Method Selection */}
             <div className="grid grid-cols-3 gap-4 mb-6">
                 <button
                    onClick={() => setPaymentMethod('Bkash')}
                    className={`p-4 rounded-xl border font-bold text-sm transition-all flex flex-col items-center gap-2 ${paymentMethod === 'Bkash' ? 'bg-[#e2136e] border-[#e2136e] text-white shadow-lg' : 'bg-[#020617]/40 border-white/5 text-slate-500 hover:text-white'}`}
                 >
                     <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#e2136e] font-bold text-xs">Bk</div>
                     bKash
                 </button>
                 <button
                    onClick={() => setPaymentMethod('Nagad')}
                    className={`p-4 rounded-xl border font-bold text-sm transition-all flex flex-col items-center gap-2 ${paymentMethod === 'Nagad' ? 'bg-[#ec1d24] border-[#ec1d24] text-white shadow-lg' : 'bg-[#020617]/40 border-white/5 text-slate-500 hover:text-white'}`}
                 >
                     <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#ec1d24] font-bold text-xs">Ng</div>
                     Nagad
                 </button>
                 <button
                    onClick={() => setPaymentMethod('Rocket')}
                    className={`p-4 rounded-xl border font-bold text-sm transition-all flex flex-col items-center gap-2 ${paymentMethod === 'Rocket' ? 'bg-[#8c3494] border-[#8c3494] text-white shadow-lg' : 'bg-[#020617]/40 border-white/5 text-slate-500 hover:text-white'}`}
                 >
                     <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#8c3494] font-bold text-xs">Rk</div>
                     Rocket
                 </button>
             </div>

             {/* Dynamic Payment Snackbar Form */}
             {paymentMethod && (
                 <div className="animate-in fade-in slide-in-from-bottom-4">
                     <div className={`rounded-xl p-6 mb-6 border relative overflow-hidden ${paymentMethod === 'Bkash' ? 'bg-[#e2136e]/10 border-[#e2136e]/30' : paymentMethod === 'Nagad' ? 'bg-[#ec1d24]/10 border-[#ec1d24]/30' : 'bg-[#8c3494]/10 border-[#8c3494]/30'}`}>
                         <div className="relative z-10 text-center">
                             <p className="text-white text-xs uppercase font-bold tracking-widest mb-2">Send Money (Personal)</p>
                             <div className="flex items-center justify-center gap-3 mb-2">
                                 <h2 className="text-3xl font-black text-white font-mono tracking-wider">01956871403</h2>
                                 <button 
                                    onClick={() => { navigator.clipboard.writeText("01956871403"); showSnackbar('Number Copied', 'info'); }}
                                    className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
                                 >
                                     <Copy className="w-4 h-4 text-white" />
                                 </button>
                             </div>
                             
                             <div className="mt-4 bg-black/20 p-3 rounded-lg inline-block">
                                 <p className="text-slate-300 text-xs mb-1">Payable Amount:</p>
                                 <div className="flex items-center justify-center gap-2">
                                     <span className="text-2xl font-bold text-white">৳{payableAmount}</span>
                                     {discountPercent > 0 && (
                                         <span className="text-sm text-slate-400 line-through">৳{amount}</span>
                                     )}
                                 </div>
                                 {discountPercent > 0 && (
                                     <div className="text-[10px] text-brand-lime font-bold mt-1 uppercase tracking-wider">
                                         {discountPercent}% DISCOUNT APPLIED
                                     </div>
                                 )}
                             </div>
                         </div>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                         <div>
                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Transaction ID</label>
                             <input 
                                value={trxId}
                                onChange={(e) => setTrxId(e.target.value)}
                                placeholder="e.g. 9H7S..."
                                className="w-full bg-[#020617]/50 border border-white/10 rounded-xl py-3 px-4 text-white focus:border-brand-purple outline-none"
                             />
                         </div>
                         <div>
                             <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Sender Number</label>
                             <input 
                                value={senderNumber}
                                onChange={(e) => setSenderNumber(e.target.value)}
                                placeholder="e.g. 017..."
                                className="w-full bg-[#020617]/50 border border-white/10 rounded-xl py-3 px-4 text-white focus:border-brand-purple outline-none"
                             />
                         </div>
                     </div>

                     <button 
                        onClick={handleManualSubmit}
                        disabled={submitting || amount < 300 || !trxId || !senderNumber}
                        className={`w-full text-white font-bold py-4 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${paymentMethod === 'Bkash' ? 'bg-[#e2136e] hover:bg-[#c2105e]' : paymentMethod === 'Nagad' ? 'bg-[#ec1d24] hover:bg-[#c0181e]' : 'bg-[#8c3494] hover:bg-[#722a79]'}`}
                     >
                        {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Payment'}
                     </button>
                 </div>
             )}

          </div>
        </div>

        {/* RIGHT COLUMN: History */}
        <div className="space-y-6">
           <div className="glass-card rounded-2xl p-6 h-[600px] flex flex-col">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <History className="w-4 h-4 text-slate-400" /> Transaction History
              </h3>
              
              <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2">
                 {transactions.length === 0 ? (
                     <div className="text-center text-slate-500 mt-10">No transactions yet.</div>
                 ) : (
                     transactions.map(tx => (
                         <div key={tx.id} className="p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                             <div className="flex justify-between items-start mb-1">
                                 <span className={`text-xs font-bold px-2 py-0.5 rounded ${tx.status === 'approved' ? 'bg-green-500/20 text-green-400' : tx.status === 'rejected' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                                     {tx.status.toUpperCase()}
                                 </span>
                                 <span className="text-white font-mono font-bold">৳{tx.amount}</span>
                             </div>
                             <div className="flex justify-between text-[10px] text-slate-400">
                                 <span>{tx.method} • {tx.sender_number}</span>
                                 <span>{new Date(tx.created_at).toLocaleDateString()}</span>
                             </div>
                             <div className="text-[10px] text-slate-500 font-mono mt-1 truncate">TRX: {tx.trx_id}</div>
                         </div>
                     ))
                 )}
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default UpgradePlan;
