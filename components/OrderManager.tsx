
import React, { useState, useEffect } from 'react';
import { supabaseService } from '../services/supabaseService';
import { 
    Package, 
    List, 
    Loader2, 
    AlertTriangle, 
    Database, 
    Download, 
    Calendar,
    Box,
    CheckCircle,
    User,
    Phone,
    MapPin,
    Clock,
    Copy,
    Search,
    Filter,
    XCircle
} from 'lucide-react';

interface OrderManagerProps {
    activePageId: string | null;
    activeFoundId: string | null;
}

interface OrderDetail {
    serial: number;
    id: string;
    page_id: string;
    phone_number: string;
    order_type: string;
    address: string;
    timestamp?: string; 
    customer_name?: string;
}

const OrderManager: React.FC<OrderManagerProps> = ({ activePageId, activeFoundId }) => {
    const [orders, setOrders] = useState<OrderDetail[]>([]);
    const [loadingOrders, setLoadingOrders] = useState(false);
    
    // Filters
    const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'yesterday' | 'specific'>('all');
    const [specificDate, setSpecificDate] = useState('');

    const [orderCopiedMap, setOrderCopiedMap] = useState<Record<number, boolean>>(() => {
        try { return JSON.parse(localStorage.getItem('control_order_copied_map') || '{}'); } catch(e) { return {}; }
    });

    useEffect(() => {
        localStorage.setItem('control_order_copied_map', JSON.stringify(orderCopiedMap));
    }, [orderCopiedMap]);

    useEffect(() => {
        if (activePageId) {
            fetchOrders();
        } else {
            setOrders([]);
        }
    }, [activePageId]);

    const fetchOrders = async () => {
        if (!activePageId) return;
        setLoadingOrders(true);
        // Use pageId to fetch orders from order_details
        const { data, error } = await supabaseService.getOrdersByIdColumn(activePageId);
        if (data && !error) {
            setOrders(data);
        }
        setLoadingOrders(false);
    };

    const handleOrderCopy = (order: OrderDetail) => {
        const text = `Name: ${order.customer_name || 'N/A'}\nPhone: ${order.phone_number}\nAddress: ${order.address}\nOrder: ${order.order_type}`;
        navigator.clipboard.writeText(text);
        setOrderCopiedMap(prev => ({...prev, [order.serial]: true}));
    };

    const handleDownloadCSV = () => {
        if (filteredOrders.length === 0) return;

        const headers = ['Serial', 'Timestamp', 'Customer Name', 'Phone', 'Address', 'Order Details', 'Status'];
        const rows = filteredOrders.map(order => [
            order.serial,
            order.timestamp ? new Date(order.timestamp).toLocaleString() : '',
            order.customer_name || '',
            order.phone_number || '',
            `"${(order.address || '').replace(/"/g, '""')}"`, // Escape quotes
            `"${(order.order_type || '').replace(/"/g, '""')}"`,
            orderCopiedMap[order.serial] ? 'Processed' : 'New'
        ]);

        const csvContent = headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
        
        // Add BOM for Excel Unicode support (Bengali characters)
        const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `orders_${activePageId}_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Filter Logic
    const filteredOrders = orders.filter(order => {
        if (dateFilter === 'all') return true;
        if (!order.timestamp) return false;
        
        const d = new Date(order.timestamp);
        const today = new Date();
        today.setHours(0,0,0,0);
        
        const orderDate = new Date(d);
        orderDate.setHours(0,0,0,0);
        
        if (dateFilter === 'today') {
            return orderDate.getTime() === today.getTime();
        }
        
        if (dateFilter === 'yesterday') {
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            return orderDate.getTime() === yesterday.getTime();
        }
        
        if (dateFilter === 'specific' && specificDate) {
            // Compare YYYY-MM-DD strings in local time
            const orderDateStr = d.toLocaleDateString('en-CA'); // Returns YYYY-MM-DD
            return orderDateStr === specificDate;
        }
        return true;
    });

    if (!activePageId) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500 animate-in fade-in">
                <AlertTriangle className="w-16 h-16 mb-4 opacity-20" />
                <h2 className="text-2xl font-bold text-white mb-2">No Page Selected</h2>
                <p className="max-w-md text-center">Please select a Facebook Page from the sidebar to view orders.</p>
            </div>
        );
    }

    if (!activeFoundId) {
        // We still show the warning if DB is not connected, but fetching uses Page ID
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500 animate-in fade-in">
                <Database className="w-16 h-16 mb-4 opacity-20 text-red-500" />
                <h2 className="text-2xl font-bold text-white mb-2">Database Not Connected</h2>
                <p className="max-w-md text-center">
                    Please go to <span className="text-white font-bold">Database Connect</span> and sync this page to enable order tracking.
                </p>
            </div>
        );
    }

    return (
        <div className="max-w-[1600px] mx-auto space-y-8 h-[calc(100vh-100px)] flex flex-col relative">
            
            {/* Background Decor */}
            <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-orange-500/5 rounded-full blur-[120px] pointer-events-none"></div>

            {/* Header */}
            <div className="flex flex-col xl:flex-row justify-between items-end gap-6 flex-shrink-0 relative z-10">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        <Package className="w-8 h-8 text-orange-500" /> Order Tracking
                    </h2>
                    <p className="text-slate-400 flex items-center gap-2">
                        Managing orders for Page ID: 
                        <span className="px-2 py-0.5 bg-white/5 rounded text-brand-lime font-mono text-xs border border-white/10">{activePageId}</span>
                    </p>
                </div>
                
                <div className="flex flex-wrap items-center gap-3 animate-in fade-in slide-in-from-right-4 bg-[#0f172a]/60 backdrop-blur-md p-2 rounded-2xl border border-white/5">
                    {/* Date Filters */}
                    <div className="flex bg-white/5 p-1 rounded-xl border border-white/5">
                        {(['all', 'today', 'yesterday'] as const).map(f => (
                            <button
                                key={f}
                                onClick={() => { setDateFilter(f); setSpecificDate(''); }}
                                className={`px-4 py-2 rounded-lg text-xs font-bold capitalize transition-all ${dateFilter === f ? 'bg-orange-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>

                    {/* Specific Date Picker */}
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Calendar className={`w-4 h-4 ${dateFilter === 'specific' ? 'text-orange-500' : 'text-slate-500'}`} />
                        </div>
                        <input 
                            type="date"
                            value={specificDate}
                            onChange={(e) => { 
                                setSpecificDate(e.target.value); 
                                setDateFilter('specific'); 
                            }}
                            className={`pl-10 pr-4 py-2 rounded-xl border bg-[#020617]/50 text-white text-sm focus:outline-none focus:border-orange-500 transition-all ${dateFilter === 'specific' ? 'border-orange-500' : 'border-white/10'}`}
                        />
                        {dateFilter === 'specific' && (
                            <button 
                                onClick={() => { setDateFilter('all'); setSpecificDate(''); }}
                                className="absolute -top-2 -right-2 bg-slate-800 text-slate-400 rounded-full p-0.5 hover:text-white"
                            >
                                <XCircle className="w-3 h-3" />
                            </button>
                        )}
                    </div>

                    <div className="w-px h-8 bg-white/10 mx-2"></div>

                    {/* Actions */}
                    <button 
                        onClick={handleDownloadCSV} 
                        disabled={filteredOrders.length === 0}
                        className="px-4 py-2 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-600/20 rounded-xl flex items-center gap-2 text-sm font-bold transition-all disabled:opacity-50 hover:shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                    >
                        <Download className="w-4 h-4" /> CSV
                    </button>
                    
                    <button onClick={fetchOrders} className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-colors border border-white/5">
                        <List className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Content Grid (Centered Layout) */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 relative z-10">
                {loadingOrders ? (
                    <div className="flex flex-col items-center justify-center h-[50vh]">
                        <Loader2 className="w-12 h-12 animate-spin text-orange-500 mb-4" />
                        <p className="text-slate-500 animate-pulse">Syncing orders...</p>
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 bg-white/5 rounded-[40px] border border-white/5 border-dashed m-4">
                        <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6">
                            <Package className="w-10 h-10 opacity-30" />
                        </div>
                        <p className="text-xl font-bold text-white mb-2">No Orders Found</p>
                        <p className="text-sm">Try changing the date filter or waiting for new orders.</p>
                        {dateFilter !== 'all' && (
                            <button 
                                onClick={() => { setDateFilter('all'); setSpecificDate(''); }}
                                className="mt-4 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm text-slate-400 hover:text-white transition-colors"
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="flex flex-wrap justify-center content-start gap-8 pb-20">
                        {filteredOrders.map((order, idx) => {
                            const isCopied = orderCopiedMap[order.serial];
                            return (
                                <div 
                                    key={order.serial}
                                    onClick={() => handleOrderCopy(order)}
                                    className={`
                                        relative p-6 rounded-[32px] border cursor-pointer transition-all duration-300 group
                                        w-full md:w-[380px] min-h-[260px] flex flex-col justify-between
                                        hover:-translate-y-2 hover:shadow-2xl
                                        ${isCopied 
                                            ? 'bg-gradient-to-br from-[#022c22] to-[#064e3b] border-emerald-500/30 shadow-[0_0_40px_rgba(16,185,129,0.15)]' 
                                            : 'bg-[#0f172a]/80 backdrop-blur-xl border-white/10 hover:border-orange-500/40 hover:shadow-[0_0_40px_rgba(249,115,22,0.1)]'
                                        }
                                    `}
                                    style={{ animationDelay: `${idx * 50}ms` }}
                                >
                                    {/* Card Header */}
                                    <div>
                                        <div className="flex justify-between items-start mb-6">
                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-all ${isCopied ? 'bg-emerald-500 text-white' : 'bg-white/5 text-orange-500 border border-white/10'}`}>
                                                {isCopied ? <CheckCircle className="w-7 h-7"/> : <Box className="w-7 h-7"/>}
                                            </div>
                                            <div className="flex flex-col items-end gap-1">
                                                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${isCopied ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/20' : 'bg-orange-500/10 text-orange-400 border-orange-500/20'}`}>
                                                    <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${isCopied ? 'bg-emerald-400' : 'bg-orange-400'}`}></div>
                                                    {isCopied ? 'Processed' : 'New Order'}
                                                </div>
                                                <span className="text-[10px] text-slate-500 font-mono">#{order.serial}</span>
                                            </div>
                                        </div>
                                        
                                        <h4 className="text-white font-bold text-lg mb-2 line-clamp-2 leading-snug min-h-[3.5rem]">
                                            {order.order_type || 'No Product Information'}
                                        </h4>
                                        
                                        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/5">
                                            <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
                                                <User className="w-3 h-3 text-slate-400"/>
                                            </div>
                                            <p className="text-sm font-medium text-slate-300">{order.customer_name || 'Guest Customer'}</p>
                                        </div>
                                        
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3 text-xs p-3 rounded-xl bg-black/20 border border-white/5 group-hover:border-white/10 transition-colors">
                                                <Phone className="w-4 h-4 text-slate-400"/>
                                                <span className="font-mono text-slate-300 text-sm tracking-wide">{order.phone_number}</span>
                                            </div>
                                            <div className="flex items-start gap-3 text-xs p-3 rounded-xl bg-black/20 border border-white/5 group-hover:border-white/10 transition-colors">
                                                <MapPin className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0"/>
                                                <span className="text-slate-300 line-clamp-2 leading-relaxed">{order.address}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card Footer */}
                                    <div className="flex items-center justify-between pt-4 mt-2">
                                        <span className="text-[10px] text-slate-500 flex items-center gap-1.5 font-medium uppercase tracking-wide bg-white/5 px-2 py-1 rounded-lg">
                                            <Clock className="w-3 h-3"/>
                                            {order.timestamp ? new Date(order.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}
                                        </span>
                                        <span className={`text-xs font-bold flex items-center gap-1.5 transition-colors ${isCopied ? 'text-emerald-400' : 'text-slate-500 group-hover:text-white'}`}>
                                            <Copy className="w-3 h-3"/> {isCopied ? 'Copied to Clipboard' : 'Click card to copy'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderManager;
