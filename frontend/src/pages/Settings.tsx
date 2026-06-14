import { useCallback, useEffect, useState, type FormEvent } from "react";
import { 
  Save, 
  Server, 
  Cpu, 
  BellRing, 
  Terminal,
  RotateCcw,
  Check
} from "lucide-react";
import AnimatedPage from "../components/AnimatedPage";
import PageHeader from "../components/PageHeader";
import { getApiBaseUrl, getApiHealth, resetApiBaseUrl, setApiBaseUrl } from "../lib/api";

export default function Settings() {
  const [apiUrl, setApiUrl] = useState(getApiBaseUrl());
  const [selectedModel, setSelectedModel] = useState("gemini-2.5-flash");
  const [temperature, setTemperature] = useState(0.2);
  const [maxTokens, setMaxTokens] = useState(4096);
  const [slackWebhook, setSlackWebhook] = useState("https://hooks.slack.com/services/T00000000/B00000000/XXXXXX");
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushAlerts, setPushAlerts] = useState(true);
  const [showSavedToast, setShowSavedToast] = useState(false);
  const [apiStatus, setApiStatus] = useState("CHECKING");
  const [apiLatency, setApiLatency] = useState<string>("--");
  const [statusDetail, setStatusDetail] = useState<string>("Checking backend availability...");

  const refreshApiStatus = useCallback(async (baseUrl?: string) => {
    const startedAt = Date.now();
    setApiStatus("CHECKING");
    setStatusDetail("Checking backend availability...");

    try {
      if (baseUrl) {
        setApiBaseUrl(baseUrl);
      }
      await getApiHealth();
      setApiStatus("CONNECTED");
      setApiLatency(`${Date.now() - startedAt} ms`);
      setStatusDetail("Backend API is reachable.");
    } catch (error) {
      setApiStatus("DISCONNECTED");
      setApiLatency("--");
      setStatusDetail(error instanceof Error ? error.message : "Backend API is unreachable.");
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshApiStatus();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [refreshApiStatus]);
  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.preventDefault();
    await refreshApiStatus(apiUrl);
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 3000);
  };

  const handleRestoreDefaults = async () => {
    const restoredUrl = resetApiBaseUrl();
    setApiUrl(restoredUrl);
    await refreshApiStatus(restoredUrl);
  };

  return (
    <AnimatedPage>
      <div className="flex flex-col gap-6">
        <PageHeader
          category="Workspace"
          title="System & AI Settings"
          subtitle="Configure backend server interfaces, local model parameters, alerts triggers, and integrations."
        />

        <form onSubmit={handleSave} className="flex flex-col lg:flex-row gap-6">
          {/* Main settings options */}
          <div className="flex-1 flex flex-col gap-6">
            
            {/* Backend Integration settings */}
            <div className="bg-[#0c1222] border border-white/[0.06] rounded-xl p-5 flex flex-col gap-4">
              <div className="flex items-center gap-2 border-b border-white/[0.06] pb-3">
                <Server size={16} className="text-cyan-400" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                  Backend API Interface
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-slate-500 uppercase font-bold">API Base Endpoint</label>
                  <input
                    type="url"
                    value={apiUrl}
                    onChange={(e) => setApiUrl(e.target.value)}
                    className="bg-[#090f1e] border border-white/[0.08] text-xs text-slate-300 rounded-lg px-3 py-2 outline-none focus:border-cyan-500/30 transition-all font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-slate-500 uppercase font-bold">Request Timeout (ms)</label>
                  <input
                    type="number"
                    defaultValue="30000"
                    className="bg-[#090f1e] border border-white/[0.08] text-xs text-slate-300 rounded-lg px-3 py-2 outline-none focus:border-cyan-500/30 transition-all font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Model settings */}
            <div className="bg-[#0c1222] border border-white/[0.06] rounded-xl p-5 flex flex-col gap-4">
              <div className="flex items-center gap-2 border-b border-white/[0.06] pb-3">
                <Cpu size={16} className="text-cyan-400" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                  Model & Inference Parameters
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-slate-500 uppercase font-bold">Default AI Model</label>
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="bg-[#090f1e] border border-white/[0.08] text-xs text-slate-300 rounded-lg px-3 py-2 outline-none focus:border-cyan-500/30 transition-all cursor-pointer"
                  >
                    <option value="gemini-2.5-flash">Gemini 2.5 Flash (Default)</option>
                    <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                    <option value="claude-3.5-sonnet">Claude 3.5 Sonnet</option>
                    <option value="gpt-4o">GPT-4o Mini</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-slate-500 uppercase font-bold">Max Output Tokens</label>
                  <input
                    type="number"
                    value={maxTokens}
                    onChange={(e) => setMaxTokens(parseInt(e.target.value) || 2048)}
                    className="bg-[#090f1e] border border-white/[0.08] text-xs text-slate-300 rounded-lg px-3 py-2 outline-none focus:border-cyan-500/30 transition-all font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-slate-500 uppercase font-bold">Temperature ({temperature})</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    className="accent-cyan-500 cursor-pointer h-2 bg-[#090f1e] rounded-lg border border-white/[0.08] mt-2"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-slate-500 uppercase font-bold">Stream Responses</label>
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="accent-cyan-500 w-4 h-4 cursor-pointer"
                    />
                    <span className="text-xs text-slate-400">Enable Server-Sent Events (SSE) streaming</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Notification Integrations */}
            <div className="bg-[#0c1222] border border-white/[0.06] rounded-xl p-5 flex flex-col gap-4">
              <div className="flex items-center gap-2 border-b border-white/[0.06] pb-3">
                <BellRing size={16} className="text-cyan-400" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
                  Alert & Operations Integrations
                </h3>
              </div>
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={emailAlerts}
                      onChange={(e) => setEmailAlerts(e.target.checked)}
                      className="accent-cyan-500 w-4 h-4 cursor-pointer"
                      id="email-alerts"
                    />
                    <label htmlFor="email-alerts" className="text-xs text-slate-300 cursor-pointer">Email Digests</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={pushAlerts}
                      onChange={(e) => setPushAlerts(e.target.checked)}
                      className="accent-cyan-500 w-4 h-4 cursor-pointer"
                      id="push-alerts"
                    />
                    <label htmlFor="push-alerts" className="text-xs text-slate-300 cursor-pointer">SOC Push Notifications</label>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-slate-500 uppercase font-bold">Slack Incoming Webhook</label>
                  <input
                    type="text"
                    value={slackWebhook}
                    onChange={(e) => setSlackWebhook(e.target.value)}
                    className="bg-[#090f1e] border border-white/[0.08] text-xs text-slate-300 rounded-lg px-3 py-2 outline-none focus:border-cyan-500/30 transition-all font-mono"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Right action/details side info */}
          <div className="w-full lg:w-[320px] flex flex-col gap-6">
            <div className="bg-[#0c1222] border border-white/[0.06] rounded-xl p-5 flex flex-col gap-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-white/[0.06] pb-2">
                Operations Actions
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Save configurations to persist backend addresses and token parameters. Changes affect AI generation speeds and UI update frequencies.
              </p>
              
              <button
                type="submit"
                className="flex items-center justify-center gap-2 w-full py-2 bg-cyan-500 hover:bg-cyan-600 text-slate-950 text-xs font-bold rounded-lg transition-all cursor-pointer"
              >
                <Save size={14} /> Save Configurations
              </button>

              <button
                type="button"
                onClick={handleRestoreDefaults}
                className="flex items-center justify-center gap-2 w-full py-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-300 hover:text-white text-xs font-bold rounded-lg transition-all cursor-pointer"
              >
                <RotateCcw size={14} /> Restore Defaults
              </button>
            </div>

            <div className="bg-[#0c1222] border border-white/[0.06] rounded-xl p-5 flex flex-col gap-3">
              <div className="flex items-center gap-1.5">
                <Terminal size={14} className="text-cyan-400" />
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  System Diagnostics
                </h4>
              </div>
              <div className="bg-[#090f1e] p-3 rounded-lg border border-white/[0.04] font-mono text-[10px] text-slate-400 space-y-1.5 leading-normal">
                <div>APP_ENV: <span className="text-emerald-400">SOC_OPERATOR</span></div>
                  <div>API_STATUS: <span className={apiStatus === "CONNECTED" ? "text-emerald-400" : apiStatus === "DISCONNECTED" ? "text-red-400" : "text-cyan-400"}>{apiStatus}</span></div>
                  <div>LATENCY: <span className="text-slate-300">{apiLatency}</span></div>
                <div>VERSION: <span className="text-slate-300">1.0.0-release</span></div>
                <div>USER: <span className="text-cyan-400">a.kapoor@aegis.local</span></div>
                  <div className="pt-1 text-slate-500">{statusDetail}</div>
                </div>
            </div>
          </div>
        </form>

        {/* Saved Toast Alert */}
        {showSavedToast && (
          <div className="fixed bottom-6 right-6 bg-[#0c1222] border border-cyan-500/30 text-cyan-400 px-4 py-2.5 rounded-lg shadow-xl flex items-center gap-2 z-50 animate-bounce glow-cyan">
            <Check size={16} />
            <span className="text-xs font-bold uppercase tracking-wider">Configurations Saved Successfully</span>
          </div>
        )}
      </div>
    </AnimatedPage>
  );
}
