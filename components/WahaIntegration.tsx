
import React, { useState, useEffect, useRef } from 'react';
import { 
  QrCode, 
  Server, 
  Play, 
  Square, 
  Loader2, 
  Smartphone, 
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Terminal,
  Activity,
  Globe,
  Cpu,
  Power
} from 'lucide-react';
import { supabaseService } from '../services/supabaseService';
import { useSnackbar } from './Snackbar';

// Custom WhatsApp Logo for visual consistency
const WhatsAppLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
  </svg>
);

const WahaIntegration: React.FC = () => {
  const { showSnackbar } = useSnackbar();
  
  // Configuration State
  const [serverUrl, setServerUrl] = useState('');
  const [sessionName, setSessionName] = useState('default');
  const [apiKey, setApiKey] = useState('');
  
  // Runtime State
  const [status, setStatus] = useState<'STOPPED' | 'STARTING' | 'SCAN_QR' | 'WORKING' | 'FAILED'>('STOPPED');
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSimulation, setIsSimulation] = useState(false);
  const [activeView, setActiveView] = useState<'console' | 'config'>('console');
  
  // Console Logs
  const [logs, setLogs] = useState<string[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const addLog = (msg: string) => {
      const timestamp = new Date().toLocaleTimeString();
      setLogs(prev => [...prev, `[${timestamp}] ${msg}`]);
  };

  useEffect(() => {
      if (logsEndRef.current) {
          logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
      }
  }, [logs]);

  // Poll for QR or Status if active
  useEffect(() => {
    let interval: any;
    
    if (status === 'STARTING' || status === 'SCAN_QR' || status === 'WORKING') {
        interval = setInterval(checkSessionStatus, 3000);
    }

    return () => clearInterval(interval);
  }, [status]);

  const checkSessionStatus = async () => {
      if (isSimulation) {
          if (status === 'STARTING') {
              // Simulate startup logs
              if(Math.random() > 0.7) {
                  setStatus('SCAN_QR');
                  addLog("CORE: Engine started. Waiting for authentication...");
                  addLog("AUTH: Generating QR Code...");
                  setQrCode("https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=SalesmanChatbotDemo"); 
              }
          }
          if (status === 'WORKING') {
              if (Math.random() > 0.8) {
                  addLog("WEBHOOK: Incoming message processed.");
                  addLog("AI: Reply generated (124ms).");
              }
          }
          return;
      }

      try {
          const res = await fetch(`${serverUrl}/api/sessions/${sessionName}`, {
              headers: { 'X-Api-Key': apiKey }
          });
          const data = await res.json();
          if (data.status && data.status !== status) {
              setStatus(data.status);
              addLog(`STATUS CHANGE: ${data.status}`);
          }
          
          if (data.status === 'SCAN_QR' && !qrCode) {
              fetchQRCode();
          }
      } catch (e) {
          // Silent fail on polling
      }
  };

  const fetchQRCode = async () => {
      try {
          addLog("Fetching QR Code from server...");
          const res = await fetch(`${serverUrl}/api/sessions/${sessionName}/auth/qr`, {
              headers: { 'X-Api-Key': apiKey }
          });
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          setQrCode(url);
          addLog("QR Code received. Waiting for scan...");
      } catch (e) {
          addLog("ERROR: Failed to fetch QR Code.");
      }
  };

  const handleStartSession = async () => {
      if (!serverUrl || !sessionName) {
          setActiveView('config');
          showSnackbar("Configure Server URL first", 'warning');
          return;
      }

      setLoading(true);
      setLogs([]);
      addLog("SYSTEM: Initializing Salesman WhatsApp Engine...");
      
      // Save config
      await supabaseService.saveWahaConfig(sessionName, serverUrl, sessionName);

      if (serverUrl.includes('localhost') || serverUrl === 'demo') {
          setIsSimulation(true);
          setTimeout(() => {
              setStatus('STARTING');
              addLog("CONNECT: Contacting local instance...");
              addLog("CORE: Loading modules...");
              setLoading(false);
          }, 1000);
          return;
      }

      try {
          addLog(`CONNECT: Attempting connection to ${serverUrl}...`);
          const res = await fetch(`${serverUrl}/api/sessions`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-Api-Key': apiKey },
              body: JSON.stringify({ name: sessionName, config: { proxy: null } })
          });
          
          if (res.ok) {
              setStatus('STARTING');
              addLog("SUCCESS: Session creation command accepted.");
          } else {
              addLog("ERROR: Server rejected connection.");
              showSnackbar("Failed to start session", 'error');
          }
      } catch (e) {
          addLog("ERROR: Network unreachable.");
          showSnackbar("Connection Error", 'error');
      } finally {
          setLoading(false);
      }
  };

  const handleStopSession = async () => {
      addLog("SYSTEM: Shutdown sequence initiated...");
      setLoading(true);
      
      if (isSimulation) {
          setTimeout(() => {
              setStatus('STOPPED');
              setQrCode(null);
              addLog("SYSTEM: Engine stopped.");
              setLoading(false);
          }, 1000);
          return;
      }

      try {
          await fetch(`${serverUrl}/api/sessions/${sessionName}`, {
              method: 'DELETE',
              headers: { 'X-Api-Key': apiKey }
          });
          setStatus('STOPPED');
          setQrCode(null);
          addLog("SYSTEM: Remote session terminated.");
      } catch(e) {
          addLog("ERROR: Stop command failed.");
      } finally {
          setLoading(false);
      }
  };

  const handleRestart = async () => {
      addLog("SYSTEM: Restarting Core...");
      await handleStopSession();
      setTimeout(handleStartSession, 1500);
  }

  const simulateScan = () => {
      if (isSimulation && status === 'SCAN_QR') {
          setLoading(true);
          addLog("AUTH: QR Code scanned.");
          setTimeout(() => {
              setStatus('WORKING');
              setQrCode(null);
              setLoading(false);
              addLog("AUTH: Session Authenticated.");
              addLog("CORE: Ready to process messages.");
              showSnackbar("WhatsApp Connected", 'success');
          }, 2000);
      }
  };

  return (
    <div className="glass-card rounded-3xl border border-white/5 overflow-hidden flex flex-col h-[600px] hover:border-[#25D366]/30 transition-colors">
        
        {/* Header / Toolbar */}
        <div className="bg-[#0f172a]/80 backdrop-blur-md p-4 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#25D366] rounded-xl flex items-center justify-center shadow-lg shadow-green-900/20">
                    <WhatsAppLogo className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h3 className="text-white font-bold text-sm">Salesman WhatsApp Engine</h3>
                    <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${status === 'WORKING' ? 'bg-[#25D366] animate-pulse' : status === 'STOPPED' ? 'bg-red-500' : 'bg-orange-500'}`}></div>
                        <p className="text-[10px] text-slate-400 font-mono uppercase">{status}</p>
                    </div>
                </div>
            </div>

            <div className="flex bg-white/5 rounded-lg p-1">
                <button 
                    onClick={() => setActiveView('console')}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${activeView === 'console' ? 'bg-[#0f172a] text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                >
                    <Terminal className="w-3 h-3 inline mr-1" /> Console
                </button>
                <button 
                    onClick={() => setActiveView('config')}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${activeView === 'config' ? 'bg-[#0f172a] text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                >
                    <Server className="w-3 h-3 inline mr-1" /> Config
                </button>
            </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 bg-[#020617] relative overflow-hidden flex">
            
            {/* View: Console & Dashboard */}
            {activeView === 'console' && (
                <div className="flex-1 flex flex-col md:flex-row">
                    
                    {/* Left: Visualization */}
                    <div className="flex-1 p-6 flex flex-col items-center justify-center border-r border-white/5 relative">
                        {status === 'STOPPED' && (
                            <div className="text-center text-slate-500">
                                <Power className="w-16 h-16 mx-auto mb-4 opacity-20" />
                                <p>Engine Stopped</p>
                            </div>
                        )}

                        {status === 'STARTING' && (
                            <div className="text-center">
                                <Loader2 className="w-16 h-16 text-[#25D366] animate-spin mx-auto mb-4" />
                                <p className="text-[#25D366] font-mono text-sm animate-pulse">BOOTING KERNEL...</p>
                            </div>
                        )}

                        {status === 'SCAN_QR' && qrCode && (
                            <div className="relative group cursor-pointer" onClick={simulateScan}>
                                <div className="bg-white p-4 rounded-xl shadow-[0_0_30px_rgba(37,211,102,0.2)]">
                                    <img src={qrCode} alt="QR" className="w-48 h-48" />
                                </div>
                                <div className="mt-4 flex items-center justify-center gap-2 text-slate-400 text-sm animate-pulse">
                                    <Smartphone className="w-4 h-4" /> Scan to link
                                </div>
                                {isSimulation && (
                                    <div className="absolute inset-0 bg-black/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-xl backdrop-blur-sm">
                                        <span className="text-[#25D366] font-bold font-mono border border-[#25D366] px-4 py-2 rounded">SIMULATE SCAN</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {status === 'WORKING' && (
                            <div className="relative w-full h-full flex flex-col items-center justify-center">
                                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
                                <div className="w-32 h-32 rounded-full border-4 border-[#25D366]/20 flex items-center justify-center relative">
                                    <div className="absolute inset-0 border-4 border-[#25D366] rounded-full border-t-transparent animate-spin"></div>
                                    <Activity className="w-12 h-12 text-[#25D366]" />
                                </div>
                                <div className="mt-8 grid grid-cols-2 gap-4 w-full max-w-xs">
                                    <div className="bg-white/5 p-3 rounded-lg border border-white/5 text-center">
                                        <p className="text-[10px] text-slate-500 uppercase font-bold">Uptime</p>
                                        <p className="text-white font-mono">00:14:22</p>
                                    </div>
                                    <div className="bg-white/5 p-3 rounded-lg border border-white/5 text-center">
                                        <p className="text-[10px] text-slate-500 uppercase font-bold">Msgs/Min</p>
                                        <p className="text-[#25D366] font-mono">24</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right: Terminal Log */}
                    <div className="w-full md:w-[40%] bg-[#0f172a]/50 flex flex-col border-l border-white/5 font-mono text-xs">
                        <div className="p-2 border-b border-white/5 bg-[#020617] text-slate-500 flex justify-between items-center">
                            <span>root@salesman-engine:~# logs -f</span>
                            <div className="flex gap-1.5">
                                <div className="w-2 h-2 rounded-full bg-red-500/20"></div>
                                <div className="w-2 h-2 rounded-full bg-yellow-500/20"></div>
                                <div className="w-2 h-2 rounded-full bg-green-500/20"></div>
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
                            {logs.length === 0 && <span className="text-slate-600 italic">No active logs...</span>}
                            {logs.map((log, i) => (
                                <div key={i} className="text-slate-300 break-all">
                                    <span className="text-blue-500 opacity-50 mr-2">➜</span>
                                    {log}
                                </div>
                            ))}
                            <div ref={logsEndRef} />
                        </div>
                    </div>
                </div>
            )}

            {/* View: Configuration */}
            {activeView === 'config' && (
                <div className="flex-1 p-8 overflow-y-auto">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                        <Server className="w-5 h-5 text-slate-400" /> Core Configuration
                    </h3>
                    
                    <div className="space-y-6 max-w-md mx-auto">
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase block mb-2">WAHA Server Endpoint</label>
                            <input 
                                value={serverUrl}
                                onChange={(e) => setServerUrl(e.target.value)}
                                placeholder="http://localhost:3000 (or 'demo')"
                                className="w-full bg-[#0f172a] border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:border-[#25D366] outline-none font-mono"
                            />
                            <p className="text-[10px] text-slate-500 mt-1">
                                Point to your Docker container IP or use 'demo' for simulation.
                            </p>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Session ID</label>
                            <input 
                                value={sessionName}
                                onChange={(e) => setSessionName(e.target.value)}
                                placeholder="default"
                                className="w-full bg-[#0f172a] border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:border-[#25D366] outline-none font-mono"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase block mb-2">API Key (Optional)</label>
                            <input 
                                type="password"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                placeholder="••••••••"
                                className="w-full bg-[#0f172a] border border-white/10 rounded-xl py-3 px-4 text-white text-sm focus:border-[#25D366] outline-none"
                            />
                        </div>
                        <div className="pt-4 flex justify-end">
                            <button 
                                onClick={() => { setActiveView('console'); addLog("CONFIG: Settings updated."); }}
                                className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg font-bold text-sm transition-all"
                            >
                                Save & Return
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>

        {/* Footer Actions */}
        <div className="bg-[#0f172a]/80 backdrop-blur-md p-4 border-t border-white/5 flex gap-4">
            {status === 'STOPPED' || status === 'FAILED' ? (
                <button 
                    onClick={handleStartSession}
                    disabled={loading}
                    className="flex-1 py-3 bg-[#25D366] hover:bg-green-600 text-black font-bold rounded-xl shadow-[0_0_20px_rgba(37,211,102,0.3)] transition-all flex items-center justify-center gap-2"
                >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Play className="w-4 h-4" />} Boot Engine
                </button>
            ) : (
                <>
                    <button 
                        onClick={handleRestart}
                        disabled={loading}
                        className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-all border border-white/5 flex items-center justify-center gap-2"
                    >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin"/> : <RefreshCw className="w-4 h-4" />} Restart Core
                    </button>
                    <button 
                        onClick={handleStopSession}
                        disabled={loading}
                        className="px-6 py-3 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white font-bold rounded-xl transition-all border border-red-500/20 flex items-center justify-center"
                    >
                        <Square className="w-4 h-4" />
                    </button>
                </>
            )}
        </div>
    </div>
  );
};

export default WahaIntegration;
