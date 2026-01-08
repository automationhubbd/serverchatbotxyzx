
import React, { useState, useEffect } from 'react';
import { 
  Save, 
  CheckCircle, 
  ToggleLeft, 
  ToggleRight, 
  Edit, 
  Maximize2,
  Database,
  AlertTriangle,
  Loader2,
  Settings,
  Cpu,
  Zap,
  Key,
  Globe,
  X
} from 'lucide-react';
import { supabaseService } from '../services/supabaseService';
import { useSnackbar } from './Snackbar';

interface ControlPageProps {
    activePageId: string | null;
    activeFoundId: string | null;
}

// Configuration Record Schema
interface MessageDatabaseRecord {
  id: string;
  reply_message: boolean;
  swipe_reply: boolean;
  image_detection: boolean;
  image_send: boolean;
  template: boolean;
  order_tracking: boolean;
  Text_Prompt: string;
  Image_Prompt: string;
  Template_Prompt_X1: string;
  Template_Prompt_X2: string;
  page_id: string;
}

const ControlPage: React.FC<ControlPageProps> = ({ activePageId, activeFoundId }) => {
  const { showSnackbar } = useSnackbar();
  
  // Config State
  const [configRecord, setConfigRecord] = useState<MessageDatabaseRecord | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [activeField, setActiveField] = useState<keyof MessageDatabaseRecord | null>(null);

  // API Config State
  const [showApiModal, setShowApiModal] = useState(false);
  const [apiConfig, setApiConfig] = useState({
      apiKey: '',
      chatModel: '',
      ai: 'openai',
      pageAccessToken: ''
  });
  const [loadingApi, setLoadingApi] = useState(false);
  const [savingApi, setSavingApi] = useState(false);

  const AI_PROVIDERS = [
        { id: 'gemini', name: 'Google Gemini' },
        { id: 'openai', name: 'OpenAI GPT' },
        { id: 'openrouter', name: 'OpenRouter' },
        { id: 'xai', name: 'xAI Grok' },
        { id: 'groq', name: 'Groq' },
        { id: 'deepseek', name: 'DeepSeek' }
  ];

  // AUTO-LOAD DATA ON PAGE CHANGE
  useEffect(() => {
      if (activeFoundId && activePageId) {
          fetchConfiguration();
          fetchApiConfig();
      } else {
          setConfigRecord(null);
      }
  }, [activePageId, activeFoundId]);

  const fetchConfiguration = async () => {
      if (!activeFoundId || !activePageId) return;
      setLoadingConfig(true);
      
      const { data, error } = await supabaseService.getMessageConfig(activePageId);
      
      if (data) {
          setConfigRecord({
              id: String(data.id),
              reply_message: data.reply_message || false,
              swipe_reply: data.swipe_reply || false,
              image_detection: data.image_detection || false,
              image_send: data.image_send || false,
              template: data.template || false,
              order_tracking: data.order_tracking || false,
              Text_Prompt: data.Text_Prompt || '',
              Image_Prompt: data.Image_Prompt || '',
              Template_Prompt_X1: data.Template_Prompt_X1 || '',
              Template_Prompt_X2: data.Template_Prompt_X2 || '',
              page_id: data.page_id || activePageId || ''
          });
      } else {
          // Initialize Default Record if missing
          setConfigRecord({
              id: 'new',
              reply_message: false,
              swipe_reply: false,
              image_detection: false,
              image_send: false,
              template: false,
              order_tracking: false,
              Text_Prompt: '',
              Image_Prompt: '',
              Template_Prompt_X1: '',
              Template_Prompt_X2: '',
              page_id: activePageId || ''
          });
      }
      setLoadingConfig(false);
  };

  const fetchApiConfig = async () => {
      if (!activePageId) return;
      setLoadingApi(true);
      const { data } = await supabaseService.getPageApiConfig(activePageId);
      if (data) {
          setApiConfig({
              apiKey: data.api_key || '',
              chatModel: data.chat_model || '',
              ai: data.ai || 'openai',
              pageAccessToken: data.page_access_token || ''
          });
      }
      setLoadingApi(false);
  };

  const handleUpdateRecord = async () => {
      if (!configRecord || !activeFoundId || !activePageId) return;
      setSavingConfig(true);
      
      // Use upsertMessageDatabase to handle both create (new) and update logic
      const { error } = await supabaseService.upsertMessageDatabase(activeFoundId, activePageId, configRecord);
      
      setSavingConfig(false);
      if (error) {
          showSnackbar("Update failed: " + error, 'error');
      } else {
          showSnackbar("Configuration saved successfully!", 'success');
          // Refresh to get the real ID if it was 'new'
          fetchConfiguration();
      }
  };

  const handleSaveApi = async () => {
      if (!activePageId) return;
      setSavingApi(true);
      const { error } = await supabaseService.updatePageApiConfig(
          activePageId, 
          apiConfig.apiKey, 
          apiConfig.chatModel, 
          apiConfig.ai,
          apiConfig.pageAccessToken
      );
      setSavingApi(false);
      if (!error) {
          showSnackbar("API Settings Updated", 'success');
          setShowApiModal(false);
      } else {
          showSnackbar("Failed to update API settings: " + error, 'error');
      }
  };

  const toggleField = (field: keyof MessageDatabaseRecord) => {
      if (!configRecord) return;
      // Force TS to understand this is a boolean toggle
      setConfigRecord({ ...configRecord, [field]: !configRecord[field] as any });
  };

  // --- RENDERERS ---

  if (!activePageId) {
      return (
          <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500 animate-in fade-in">
              <AlertTriangle className="w-16 h-16 mb-4 opacity-20" />
              <h2 className="text-2xl font-bold text-white mb-2">No Page Selected</h2>
              <p className="max-w-md text-center">Please select a Facebook Page from the sidebar dropdown to configure automation.</p>
          </div>
      );
  }

  if (!activeFoundId) {
      return (
          <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500 animate-in fade-in">
              <Database className="w-16 h-16 mb-4 opacity-20 text-red-500" />
              <h2 className="text-2xl font-bold text-white mb-2">Database Not Connected</h2>
              <p className="max-w-md text-center mb-6">
                  The selected page is not synced with the database. Please go to the 
                  <span className="text-white font-bold mx-1">Database Connect</span> 
                  tab to generate a Secret Key.
              </p>
          </div>
      );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
          <div>
              <h2 className="text-3xl font-bold text-white mb-1 flex items-center gap-3">
                 <Settings className="w-8 h-8 text-brand-purple" /> Control Center
              </h2>
              <p className="text-slate-400 text-sm">Managing Configuration for ID: <span className="text-brand-lime font-bold font-mono ml-1">{activeFoundId}</span></p>
          </div>
          <button 
              onClick={() => setShowApiModal(true)}
              className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-lg"
          >
              <Cpu className="w-4 h-4 text-brand-lime" /> API Settings
          </button>
      </div>

      <div className="animate-in fade-in slide-in-from-left-4">
          {loadingConfig ? (
              <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-brand-purple" /></div>
          ) : configRecord ? (
              <div className="glass-card rounded-3xl p-8 border border-brand-purple/20 shadow-xl">
                  
                  {/* Full Screen Editor Overlay */}
                  {activeField && (
                    <div className="fixed inset-0 z-[100] bg-[#020617]/95 backdrop-blur-2xl flex flex-col animate-in slide-in-from-bottom-10 duration-300">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#0f172a]/50">
                            <h2 className="text-xl font-bold text-white flex items-center gap-3">
                                <Edit className="w-5 h-5 text-brand-purple" /> Edit {activeField.replace(/_/g, ' ')}
                            </h2>
                            <button onClick={() => setActiveField(null)} className="bg-brand-lime hover:bg-[#a3e635] text-black font-bold px-6 py-2 rounded-xl flex items-center gap-2">
                                <CheckCircle className="w-5 h-5" /> Done
                            </button>
                        </div>
                        <div className="flex-1 p-8">
                            <textarea
                                autoFocus
                                className="w-full h-full bg-transparent text-white text-lg font-mono outline-none resize-none placeholder-slate-600"
                                value={String(configRecord[activeField] || '')}
                                onChange={(e) => setConfigRecord({...configRecord, [activeField]: e.target.value})}
                                placeholder="Type content here..."
                            />
                        </div>
                    </div>
                  )}

                  <div className="space-y-6">
                      <div className="bg-[#0f172a]/50 rounded-2xl p-5 border border-white/5">
                          <ToggleSwitch label="Reply Message" checked={configRecord.reply_message} onChange={() => toggleField('reply_message')} />
                          {configRecord.reply_message && <ContentButton label="Reply Text Content" value={configRecord.Text_Prompt} onClick={() => setActiveField('Text_Prompt')} />}
                      </div>

                      <div className="bg-[#0f172a]/50 rounded-2xl p-5 border border-white/5">
                          <ToggleSwitch label="Swipe Reply" checked={configRecord.swipe_reply} onChange={() => toggleField('swipe_reply')} />
                      </div>

                      <div className="bg-[#0f172a]/50 rounded-2xl p-5 border border-white/5">
                          <ToggleSwitch label="Image Detection" checked={configRecord.image_detection} onChange={() => toggleField('image_detection')} />
                      </div>

                      <div className="bg-[#0f172a]/50 rounded-2xl p-5 border border-white/5">
                          <ToggleSwitch label="Image Send" checked={configRecord.image_send} onChange={() => toggleField('image_send')} />
                          {configRecord.image_send && <ContentButton label="Image URL" value={configRecord.Image_Prompt} onClick={() => setActiveField('Image_Prompt')} />}
                      </div>

                      <div className="bg-[#0f172a]/50 rounded-2xl p-5 border border-white/5">
                          <ToggleSwitch label="Template Mode" checked={configRecord.template} onChange={() => toggleField('template')} />
                          {configRecord.template && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-white/5">
                                  <ContentButton label="Template X1" value={configRecord.Template_Prompt_X1} onClick={() => setActiveField('Template_Prompt_X1')} />
                                  <ContentButton label="Template X2" value={configRecord.Template_Prompt_X2} onClick={() => setActiveField('Template_Prompt_X2')} />
                              </div>
                          )}
                      </div>

                      <div className="bg-[#0f172a]/50 rounded-2xl p-5 border border-white/5">
                          <ToggleSwitch label="Order Tracking" checked={configRecord.order_tracking} onChange={() => toggleField('order_tracking')} />
                      </div>

                      <div className="pt-6 flex justify-end">
                          <button 
                              onClick={handleUpdateRecord}
                              disabled={savingConfig}
                              className="bg-brand-purple hover:bg-purple-600 text-white font-bold px-8 py-3 rounded-xl shadow-[0_0_20px_rgba(168,85,247,0.3)] transition-all flex items-center gap-2 disabled:opacity-50"
                          >
                              {savingConfig ? 'Saving...' : <><Save className="w-4 h-4" /> Save Changes</>}
                          </button>
                      </div>
                  </div>
              </div>
          ) : (
              <div className="text-center py-20 text-slate-500">Failed to load configuration.</div>
          )}
      </div>

      {/* API Configuration Modal */}
      {showApiModal && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center bg-[#020617]/90 backdrop-blur-sm p-4 animate-in fade-in duration-200">
              <div className="glass-card max-w-lg w-full p-8 rounded-3xl border border-brand-lime/30 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar">
                  <button onClick={() => setShowApiModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white"><X className="w-6 h-6"/></button>
                  
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                      <Zap className="w-5 h-5 text-brand-lime" /> API Configuration
                  </h3>
                  
                  {loadingApi ? (
                      <div className="py-10 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-brand-lime" /></div>
                  ) : (
                      <div className="space-y-4">
                          <div>
                              <label className="text-xs font-bold text-slate-500 uppercase block mb-1">AI Provider</label>
                              <div className="relative">
                                  <Globe className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                                  <select 
                                      value={apiConfig.ai}
                                      onChange={(e) => setApiConfig({...apiConfig, ai: e.target.value})}
                                      className="w-full bg-[#0f172a] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white outline-none focus:border-brand-lime"
                                  >
                                      {AI_PROVIDERS.map(p => (
                                          <option key={p.id} value={p.id}>{p.name}</option>
                                      ))}
                                  </select>
                              </div>
                          </div>
                          <div>
                              <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Model Name</label>
                              <div className="relative">
                                  <Cpu className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                                  <input 
                                      value={apiConfig.chatModel}
                                      onChange={(e) => setApiConfig({...apiConfig, chatModel: e.target.value})}
                                      placeholder="e.g. gpt-4-turbo"
                                      className="w-full bg-[#0f172a] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white outline-none focus:border-brand-lime"
                                  />
                              </div>
                          </div>
                          <div>
                              <label className="text-xs font-bold text-slate-500 uppercase block mb-1">API Key</label>
                              <div className="relative">
                                  <Key className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                                  <input 
                                      type="password"
                                      value={apiConfig.apiKey}
                                      onChange={(e) => setApiConfig({...apiConfig, apiKey: e.target.value})}
                                      placeholder="sk-..."
                                      className="w-full bg-[#0f172a] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white font-mono outline-none focus:border-brand-lime"
                                  />
                              </div>
                          </div>
                          <div>
                              <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Page Access Token</label>
                              <textarea 
                                  value={apiConfig.pageAccessToken}
                                  onChange={(e) => setApiConfig({...apiConfig, pageAccessToken: e.target.value})}
                                  placeholder="EAA..."
                                  className="w-full bg-[#0f172a] border border-white/10 rounded-xl px-4 py-3 text-white font-mono outline-none focus:border-brand-lime h-24 text-xs"
                              />
                          </div>

                          <div className="flex gap-4 mt-8">
                              <button onClick={() => setShowApiModal(false)} className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-slate-300 font-bold rounded-xl transition-colors">Cancel</button>
                              <button 
                                  onClick={handleSaveApi}
                                  disabled={savingApi}
                                  className="flex-1 py-3 bg-brand-lime hover:bg-[#a3e635] text-black font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                              >
                                  {savingApi ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Save Changes'}
                              </button>
                          </div>
                      </div>
                  )}
              </div>
          </div>
      )}

    </div>
  );
};

// Helper Components (Unchanged)
const ToggleSwitch = ({ label, checked, onChange }: { label: string, checked: boolean, onChange: () => void }) => (
    <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-300">{label}</span>
        <button onClick={onChange} className={`transition-colors ${checked ? 'text-brand-lime' : 'text-slate-600'}`}>
            {checked ? <ToggleRight className="w-9 h-9" /> : <ToggleLeft className="w-9 h-9" />}
        </button>
    </div>
);

const ContentButton = ({ label, value, onClick }: { label: string, value: string, onClick: () => void }) => (
    <div className="mt-3">
        <label className="block text-[10px] uppercase text-slate-500 font-bold tracking-wider mb-1">{label}</label>
        <button 
            onClick={onClick}
            className="w-full text-left bg-[#020617]/30 hover:bg-brand-purple/10 border border-white/10 hover:border-brand-purple/40 rounded-xl p-3 transition-all group flex justify-between items-center"
        >
            <span className={`text-sm truncate font-mono ${!value ? 'text-slate-600 italic' : 'text-slate-300'}`}>
                {value || 'Click to set content...'}
            </span>
            <Maximize2 className="w-4 h-4 text-slate-600 group-hover:text-brand-purple" />
        </button>
    </div>
);

export default ControlPage;
