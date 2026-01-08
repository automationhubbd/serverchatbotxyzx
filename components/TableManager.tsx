import React, { useState, useEffect } from 'react';
import { supabaseService } from '../services/supabaseService';
import { Database, Search, MessageCircle, Reply, ArrowLeft, ArrowRight, Loader2, Link, AlertTriangle } from 'lucide-react';

interface TableManagerProps {
    activePageId: string | null;
}

const TableManager: React.FC<TableManagerProps> = ({ activePageId }) => {
  const [data, setData] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(0);
  const [jumpPage, setJumpPage] = useState('1'); 
  const pageSize = 10;

  // Auto-Fetch when activePageId changes
  useEffect(() => {
      if (activePageId) {
          fetchChats(activePageId, 0);
          setCurrentPage(0);
          setJumpPage('1');
      } else {
          setData([]);
          setTotalCount(0);
      }
  }, [activePageId]);

  const fetchChats = async (pageId: string, page: number) => {
    setLoading(true);
    setError(null);
    
    // Fetch directly from fb_chats using page_id (which we now have from sidebar)
    const { data: result, count, error: fetchError } = await supabaseService.getChatLogs(pageId, page, pageSize);
    
    if (fetchError) {
      setError(fetchError);
      setData([]);
      setTotalCount(0);
    } else {
      setData(result || []);
      setTotalCount(count);
    }
    setLoading(false);
  };

  const handlePageChange = (newPage: number) => {
      if (!activePageId) return;
      setCurrentPage(newPage);
      setJumpPage((newPage + 1).toString());
      fetchChats(activePageId, newPage);
  };

  const handleManualJump = (e: React.FormEvent) => {
      e.preventDefault();
      const pageNum = parseInt(jumpPage, 10);
      const totalPages = Math.ceil(totalCount / pageSize);
      
      if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
          handlePageChange(pageNum - 1);
      } else {
          setJumpPage((currentPage + 1).toString());
      }
  };

  const renderCell = (key: string, value: any) => {
    if (typeof value === 'object' && value !== null) {
        return <span className="text-xs text-slate-500 font-mono truncate max-w-[150px] block" title={JSON.stringify(value)}>{JSON.stringify(value)}</span>;
    }
    if (key === 'id' || key === 'created_at' || key.endsWith('_id')) {
      return <span className="text-brand-purple/80 font-mono text-xs">{String(value)}</span>;
    }
    return <span className="text-slate-300 font-medium">{String(value)}</span>;
  };

  const columns = data.length > 0 ? Object.keys(data[0]) : [];
  const totalPages = Math.ceil(totalCount / pageSize);

  // Metrics Logic
  // Displayed Total Messages = Raw Count / 2.5 (Requested by user)
  const displayedTotalMessages = Math.floor(totalCount / 2.5);
  // Est Replies = Displayed Total Messages / 2.5
  const totalReplies = Math.floor(displayedTotalMessages / 2.5);

  if (!activePageId) {
      return (
          <div className="flex flex-col items-center justify-center h-[70vh] text-slate-500 animate-in fade-in">
              <Database className="w-20 h-20 mb-6 opacity-20" />
              <h2 className="text-2xl font-bold text-white mb-2">No Active Page</h2>
              <p className="max-w-md text-center">Select a connected Facebook Page from the sidebar to view its chat history.</p>
          </div>
      );
  }

  return (
    <div className="max-w-[1600px] mx-auto h-[calc(100vh-100px)] flex flex-col">
      <div className="mb-6 flex-shrink-0 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                <Database className="w-8 h-8 text-blue-500" />
                Chat History
            </h2>
            <p className="text-slate-400">Viewing conversation logs for current page.</p>
          </div>
          
          <div className="flex gap-4 animate-in fade-in slide-in-from-right-4">
                <div className="p-3 bg-white/5 border border-white/10 rounded-xl min-w-[120px]">
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1 flex items-center gap-2">
                        <MessageCircle className="w-3 h-3 text-brand-lime" /> Total Msgs
                    </p>
                    <p className="text-2xl font-black text-white">{displayedTotalMessages.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-white/5 border border-white/10 rounded-xl min-w-[120px]">
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1 flex items-center gap-2">
                        <Reply className="w-3 h-3 text-brand-purple" /> Est. Replies
                    </p>
                    <p className="text-2xl font-black text-white">{totalReplies.toLocaleString()}</p>
                </div>
            </div>
      </div>

      <div className="glass-card rounded-3xl overflow-hidden border border-white/5 flex-1 flex flex-col min-h-0 relative">
            {loading && (
                <div className="absolute inset-0 bg-[#020617]/50 backdrop-blur-sm z-20 flex items-center justify-center">
                    <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
                </div>
            )}

            {error && (
                <div className="p-8 text-center text-red-400 flex flex-col items-center">
                    <AlertTriangle className="w-12 h-12 mb-4 opacity-50" />
                    <p className="font-bold">{error}</p>
                </div>
            )}

            {data.length === 0 && !loading && !error && (
                <div className="flex flex-col items-center justify-center flex-1 text-slate-500">
                    <MessageCircle className="w-12 h-12 mb-4 opacity-20" />
                    <p>No chat logs found for this page.</p>
                </div>
            )}

            {data.length > 0 && (
                <>
                    <div className="overflow-auto flex-1 custom-scrollbar">
                        <table className="w-full text-left border-collapse">
                            <thead className="sticky top-0 z-10">
                                <tr className="bg-[#0f172a]/95 backdrop-blur-md border-b border-white/10 text-xs uppercase text-slate-400 font-semibold tracking-wider shadow-lg">
                                    {columns.map(col => (
                                        <th key={col} className="px-6 py-4 whitespace-nowrap">{col}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {data.map((row, idx) => (
                                    <tr key={row.id || idx} className="hover:bg-white/5 transition-colors group animate-in fade-in duration-300" style={{animationDelay: `${idx * 50}ms`}}>
                                        {columns.map(col => (
                                            <td key={`${row.id}-${col}`} className="px-6 py-4 text-sm max-w-[200px] truncate border-r border-white/5 last:border-0">
                                                {renderCell(col, row[col])}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="border-t border-white/10 p-4 bg-[#0f172a]/80 backdrop-blur flex items-center justify-between flex-shrink-0 flex-wrap gap-4">
                        <div className="flex items-center gap-4">
                            <span className="text-xs text-slate-500">
                                Page <span className="text-white font-bold">{currentPage + 1}</span> of <span className="text-white font-bold">{totalPages || 1}</span>
                            </span>
                            <form onSubmit={handleManualJump} className="flex items-center gap-2 border-l border-white/10 pl-4">
                                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Go to</span>
                                <input 
                                    type="number" 
                                    min="1" 
                                    max={totalPages}
                                    value={jumpPage}
                                    onChange={(e) => setJumpPage(e.target.value)}
                                    className="w-16 bg-white/5 border border-white/10 rounded-lg py-1 px-2 text-xs text-center text-white focus:border-blue-500 outline-none transition-all"
                                />
                            </form>
                        </div>
                        
                        <div className="flex gap-2">
                            <button 
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 0 || loading}
                                className="p-2 rounded-lg border border-white/10 hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                            >
                                <ArrowLeft className="w-4 h-4 text-white" />
                            </button>
                            <button 
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage >= totalPages - 1 || loading}
                                className="p-2 rounded-lg border border-white/10 hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                            >
                                <ArrowRight className="w-4 h-4 text-white" />
                            </button>
                        </div>
                    </div>
                </>
            )}
      </div>
    </div>
  );
};

export default TableManager;