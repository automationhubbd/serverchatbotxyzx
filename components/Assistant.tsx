import React, { useState } from 'react';
import { generateSQL } from '../services/geminiService';
import { Sparkles, ArrowRight, Database, AlertCircle, Copy } from 'lucide-react';

const Assistant: React.FC = () => {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResponse('');
    
    const schemaDesc = `
        Tables:
        - users (id, name, email, role, created_at)
        - products (id, name, price, stock, category)
        - orders (id, user_id, total, status, created_at)
    `;
    
    const result = await generateSQL(query, schemaDesc);
    setResponse(result);
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto h-full flex flex-col justify-center">
      <div className="text-center mb-10">
        <div className="w-16 h-16 bg-gradient-to-tr from-brand-purple to-indigo-600 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(168,85,247,0.4)] transform rotate-3">
          <Sparkles className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">AI Query Architect</h2>
        <p className="text-slate-400 max-w-md mx-auto">Describe your data needs in plain English, and I'll craft the perfect SQL for your Supabase project.</p>
      </div>

      <div className="flex-1 flex flex-col gap-6">
        <div className="glass-card p-2 rounded-2xl relative group focus-within:ring-2 focus-within:ring-brand-purple/50 transition-all">
            <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. Find all users who ordered Electronics totaling more than $500..."
                className="w-full h-32 bg-transparent text-white p-5 outline-none resize-none placeholder-slate-600 text-lg"
            />
            <div className="absolute bottom-5 right-5">
                <button 
                    onClick={handleAsk}
                    disabled={loading || !query}
                    className="bg-brand-purple hover:bg-purple-500 text-white px-6 py-2.5 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-purple-900/50"
                >
                    {loading ? 'Thinking...' : <>Generate SQL <ArrowRight className="w-4 h-4" /></>}
                </button>
            </div>
        </div>

        {response && (
            <div className="glass-card rounded-2xl overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom-4 border-brand-purple/20">
                <div className="bg-white/5 px-6 py-3 flex items-center justify-between border-b border-white/5">
                    <div className="flex items-center gap-2 text-brand-purple font-medium">
                        <Database className="w-4 h-4" /> Generated SQL
                    </div>
                    <button 
                        onClick={() => navigator.clipboard.writeText(response)}
                        className="text-xs text-slate-400 hover:text-white transition-colors flex items-center gap-1"
                    >
                        <Copy className="w-3 h-3"/> Copy
                    </button>
                </div>
                <div className="p-6 overflow-x-auto bg-[#0f172a]/50">
                    <pre className="text-brand-lime font-mono text-sm leading-relaxed whitespace-pre-wrap">
                        {response}
                    </pre>
                </div>
            </div>
        )}

        {!response && !loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-xl glass-card hover:bg-white/5 transition-all cursor-pointer group border-transparent hover:border-brand-purple/30" onClick={() => setQuery("Show the top 5 most expensive products")}>
                    <p className="text-brand-purple text-sm font-bold mb-1 group-hover:underline">Example 1</p>
                    <p className="text-slate-400 text-sm">"Show the top 5 most expensive products"</p>
                </div>
                <div className="p-5 rounded-xl glass-card hover:bg-white/5 transition-all cursor-pointer group border-transparent hover:border-brand-purple/30" onClick={() => setQuery("Count how many orders were delivered last month")}>
                    <p className="text-brand-purple text-sm font-bold mb-1 group-hover:underline">Example 2</p>
                    <p className="text-slate-400 text-sm">"Count how many orders were delivered last month"</p>
                </div>
            </div>
        )}
      </div>

      {!process.env.API_KEY && (
          <div className="mt-8 p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
              <div>
                  <h4 className="text-orange-400 font-bold text-sm">Missing API Key</h4>
                  <p className="text-orange-300/80 text-xs mt-1">Please configure your Google Gemini API key to use this feature.</p>
              </div>
          </div>
      )}
    </div>
  );
};

export default Assistant;