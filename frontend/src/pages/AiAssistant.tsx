import { useState, useRef, useEffect, type FormEvent } from "react";
import { Bot, Send, User, Sparkles } from "lucide-react";
import AnimatedPage from "../components/AnimatedPage";
import PageHeader from "../components/PageHeader";
import { apkRecords } from "../data/mockData";
import type { ApkRecord } from "../data/mockData";
import { createChat } from "../lib/api";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  citations?: string[];
}

export default function AiAssistant() {
  const [selectedApkId, setSelectedApkId] = useState<string>(apkRecords[0].id);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I am the AEGIS Generative AI Cybersecurity Analyst. Select an APK target from the sidebar, and ask me questions about its permissions, malicious capabilities, campaign association, or network indicators. I am here to help you draft advisories and accelerate your investigations.",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const selectedApk = apkRecords.find(a => a.id === selectedApkId) || apkRecords[0];

  // Helper to format APK context for API payload
  const getApiContext = (apk: ApkRecord) => {
    return {
      apk_name: apk.apkName,
      package_name: apk.packageName,
      sha256: apk.sha256,
      risk_score: apk.riskScore,
      severity: apk.severity,
      permissions: apk.permissions,
      network_indicators: [...apk.domains, ...apk.ips],
      dynamic_analysis: {
        sms_access: apk.smsAccess,
        clipboard_access: apk.clipboardAccess,
        overlay_detected: apk.overlayAttack,
        network_activity: apk.networkActivity,
        keylogging_detected: false,
        screen_capture: false,
        device_admin_request: apk.permissions.includes("BIND_DEVICE_ADMIN")
      },
      certificate_analysis: {
        self_signed: true,
        expired: false,
        issuer: apk.certificates[0] || "Unknown",
        subject: apk.certificates[0] || "Unknown"
      },
      malware_indicators: {
        otp_theft: apk.otpTheft,
        credential_harvesting: apk.credentialHarvesting,
        accessibility_abuse: apk.accessibilityAbuse,
        overlay_attack: apk.overlayAttack,
        data_exfiltration: apk.riskScore >= 75,
        remote_control: apk.riskScore >= 90,
        anti_analysis: apk.obfuscationScore >= 65
      }
    };
  };

  const generateMockReply = (question: string, apk: ApkRecord): { content: string; citations: string[] } => {
    const q = question.toLowerCase();

    if (q.includes("permission")) {
      return {
        content: `The application **${apk.apkName}** requests **${apk.permissions.length} permissions**. 

Specifically, the following dangerous permissions are flagged:
${apk.permissions.map(p => `- \`${p}\`: ${getPermissionRisk(p)}`).join("\n")}

Abuse of these permissions allows this malware (identified as **${apk.malwareFamily || "Generic Trojan"}**) to establish full control over the user interface and intercept transactional SMS.`,
        citations: apk.permissions.filter((p) => ["READ_SMS", "BIND_ACCESSIBILITY_SERVICE", "SYSTEM_ALERT_WINDOW"].includes(p)),
      };
    } else if (q.includes("c2") || q.includes("network") || q.includes("domain") || q.includes("ip")) {
      return {
        content: `Here are the network indicators identified for **${apk.apkName}**:

**Command & Control Domains:**
${apk.domains.map(d => `- \`${d}\` (Active C2 Tunnel)`).join("\n")}

**Associated IP Addresses:**
${apk.ips.map(ip => `- \`${ip}\``).join("\n")}

These endpoints are used to exfiltrate harvested credentials and receive command payloads from the operators.`,
        citations: [...apk.domains, ...apk.ips],
      };
    } else if (q.includes("summary") || q.includes("assessment") || q.includes("risk") || q.includes("explain")) {
      return {
        content: `### Threat Analysis Summary for ${apk.apkName}

- **Package Name**: \`${apk.packageName}\`
- **Malware Family**: **${apk.malwareFamily || "Unknown"}**
- **Campaign**: **${apk.campaign || "Unassigned / Emerging"}**
- **Risk Score**: \`${apk.riskScore}/100\` (${apk.severity} Severity)

**Threat Narrative:**
The APK mimics a legitimate application for **${apk.targetBank} Bank**. Upon execution, it triggers a dynamic class loader to execute secondary payloads. The code indicators suggest active **${apk.accessibilityAbuse ? "Accessibility Abuse" : ""}** and **${apk.otpTheft ? "OTP Theft" : ""}** routines.

**Infrastructure Linkage:**
Shared network assets correlate this APK directly with the **${apk.campaign || "RogueAuthenticator"}** campaign which targets Indian banking users.`,
        citations: [apk.packageName, apk.sha256.substring(0, 10)],
      };
    }

    return {
      content: `Regarding your query about **${apk.apkName}** (\`${apk.packageName}\`):

The APK has been classified with a risk score of **${apk.riskScore}/100** due to the presence of suspicious APIs and critical permission requests. In our sandbox analysis, we observed active background telemetry and hooks into Android UI components.

If you are drafting a customer security advisory or preparing a CERT-In notification, we recommend blocking the following domains immediately:
${apk.domains.map(d => `- \`https://${d}\``).join("\n")}

Is there a specific behavior, such as SMS harvesting or accessibility abuse, you'd like me to elaborate on?`,
      citations: ["risk_score", ...apk.domains],
    };
  };

  const getPermissionRisk = (permission: string): string => {
    if (permission === "BIND_ACCESSIBILITY_SERVICE") return "CRITICAL - Used to log keystrokes and capture screen text.";
    if (permission === "READ_SMS" || permission === "RECEIVE_SMS") return "HIGH - Used to intercept transaction OTP codes.";
    if (permission === "SYSTEM_ALERT_WINDOW") return "HIGH - Used for launching overlay phishing interfaces.";
    return "Medium/Low - General function required for network access or background execution.";
  };

  const handleSend = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessageText = input;
    setInput("");
    setLoading(true);

    const newUserMessage: Message = {
      role: "user",
      content: userMessageText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newUserMessage]);

    try {
      const data = await createChat({
        question: userMessageText,
        session_id: sessionId || undefined,
        analysis_context: sessionId ? undefined : getApiContext(selectedApk)
      });
      setSessionId(data.session_id);
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
          timestamp: new Date(),
          citations: data.evidence_citations
        }
      ]);
    } catch {
      console.warn("Backend chat endpoint failed or unreachable, falling back to mock reply.");
      // Simulated response delay
      setTimeout(() => {
        const reply = generateMockReply(userMessageText, selectedApk);
        setMessages(prev => [
          ...prev,
          {
            role: "assistant",
            content: reply.content,
            timestamp: new Date(),
            citations: reply.citations
          }
        ]);
      }, 1000);
    } finally {
      setLoading(false);
    }
  };

  const selectSuggested = (prompt: string) => {
    setInput(prompt);
  };

  return (
    <AnimatedPage>
      <div className="flex flex-col h-[calc(100vh-80px)]">
        <PageHeader
          category="AI Operations"
          title="Generative Threat Analyst"
          subtitle="Interact with the grounded AI assistant to query technical details and generate threat advisories."
        />

        <div className="flex-1 flex gap-4 overflow-hidden min-h-0">
          {/* Target APK Selection Sidebar */}
          <div className="w-64 bg-[#0c1222] border border-white/[0.06] rounded-xl p-4 flex flex-col gap-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-white/[0.06] pb-2">
              Select Target APK
            </h3>
            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
              {apkRecords.slice(0, 15).map((apk) => {
                const isSelected = apk.id === selectedApkId;
                return (
                  <button
                    key={apk.id}
                    onClick={() => {
                      setSelectedApkId(apk.id);
                      setSessionId(null); // Reset session for new APK target
                      setMessages([
                        {
                          role: "assistant",
                          content: `Context updated to **${apk.apkName}**. Ask me anything about this target's behaviors, network signatures, or risk details.`,
                          timestamp: new Date()
                        }
                      ]);
                    }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                      isSelected
                        ? "bg-cyan-500/[0.08] border-cyan-500/40 text-cyan-400"
                        : "bg-white/[0.02] border-white/[0.04] text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{apk.apkName}</div>
                      <div className="text-[10px] text-slate-500 font-mono truncate mt-0.5">{apk.packageName}</div>
                    </div>
                    <span className={`text-[10px] font-bold font-mono px-1.5 py-0.5 rounded ml-2 ${
                      apk.riskScore >= 80 ? "bg-red-500/10 text-red-400" : apk.riskScore >= 50 ? "bg-orange-500/10 text-orange-400" : "bg-emerald-500/10 text-emerald-400"
                    }`}>
                      {apk.riskScore}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chat Interface */}
          <div className="flex-1 bg-[#0c1222] border border-white/[0.06] rounded-xl flex flex-col overflow-hidden relative">
            {/* Header info bar */}
            <div className="px-4 py-3 bg-[#090f1e]/40 border-b border-white/[0.06] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-cyan-400 animate-pulse" />
                <span className="text-xs font-semibold text-slate-300">
                  Discussing: <span className="font-mono text-cyan-400">{selectedApk.apkName}</span>
                </span>
              </div>
              <span className="text-[10px] bg-slate-500/10 border border-slate-500/20 text-slate-500 px-2 py-0.5 rounded font-mono uppercase">
                Grounded Prompt Mode
              </span>
            </div>

            {/* Messages container */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3 max-w-[85%] ${
                    msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-white border ${
                    msg.role === "user" 
                      ? "bg-slate-700 border-slate-600" 
                      : "bg-gradient-to-br from-cyan-500 to-blue-600 border-cyan-500/30"
                  }`}>
                    {msg.role === "user" ? <User size={14} /> : <Bot size={14} />}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div className={`p-3.5 rounded-xl text-xs leading-relaxed border ${
                      msg.role === "user"
                        ? "bg-[#090f1e] border-white/[0.06] text-slate-200 rounded-tr-none"
                        : "bg-[#11192e] border-cyan-500/[0.08] text-slate-300 rounded-tl-none"
                    }`}>
                      <div className="prose prose-invert max-w-none text-slate-300 whitespace-pre-line">
                        {msg.content}
                      </div>

                      {/* Citations block */}
                      {msg.citations && msg.citations.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex flex-wrap gap-1.5 items-center">
                          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mr-1">Citations:</span>
                          {msg.citations.map((cite, cIdx) => (
                            <span 
                              key={cIdx} 
                              className="px-1.5 py-0.5 bg-white/[0.03] border border-white/[0.08] rounded text-[9px] font-mono text-slate-400 hover:text-slate-200 transition-colors"
                            >
                              {cite}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="text-[9px] text-slate-600 font-mono ml-1.5 self-start">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex gap-3 max-w-[85%] mr-auto">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-cyan-500 to-blue-600 border border-cyan-500/30 text-white">
                    <Bot size={14} className="animate-pulse" />
                  </div>
                  <div className="bg-[#11192e] border border-cyan-500/[0.08] p-3.5 rounded-xl rounded-tl-none flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggested prompts on new/inactive states */}
            {messages.length <= 2 && !loading && (
              <div className="px-4 pb-3 flex flex-wrap gap-2 justify-center">
                {[
                  `Explain permissions for ${selectedApk.apkName}`,
                  `What are the C2 indicators for this sample?`,
                  `Analyze the risk score of ${selectedApk.apkName}`,
                ].map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => selectSuggested(prompt)}
                    className="px-2.5 py-1.5 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] rounded-lg text-[10px] text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {/* Input bar */}
            <form onSubmit={handleSend} className="p-3 bg-[#090f1e]/60 border-t border-white/[0.06] flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask the AI Analyst about permissions, domains, certificates..."
                className="flex-1 bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-2.5 text-xs text-slate-300 placeholder:text-slate-600 outline-none focus:border-cyan-500/40 focus:bg-white/[0.05] transition-all"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className={`p-2.5 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                  input.trim() && !loading
                    ? "bg-cyan-500 border-cyan-600 text-slate-950 hover:bg-cyan-600"
                    : "bg-white/[0.02] border-white/[0.06] text-slate-600 cursor-not-allowed"
                }`}
              >
                <Send size={14} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </AnimatedPage>
  );
}
