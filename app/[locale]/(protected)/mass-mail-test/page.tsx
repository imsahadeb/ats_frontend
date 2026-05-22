"use client";

import React, { useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Send,
  Mail,
  Users,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Settings2,
  Clock,
  PlayCircle,
  PauseCircle,
  RotateCcw,
  Sparkles,
  Loader2,
  FileText,
  Unplug
} from "lucide-react";
import { toast } from "sonner";

// Basic Badge component for local use to ensure it works
const Badge = ({ children, className }: { children: React.ReactNode, className?: string }) => (
  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className}`}>
    {children}
  </span>
);

export default function MassMailTestPage() {
  const [recipients, setRecipients] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [batchSize, setBatchSize] = useState(50);
  const [delay, setDelay] = useState(1000); // 1 second

  const searchParams = useSearchParams();
  const router = useRouter();
  const [connectedAccounts, setConnectedAccounts] = useState<{ email: string, provider: string }[]>([]);
  const [activeAccountEmail, setActiveAccountEmail] = useState<string | null>(null);
  
  const [showSmtpForm, setShowSmtpForm] = useState(false);
  const [smtpConfig, setSmtpConfig] = useState({ host: '', port: 587, username: '', password: '', secure: true });

  useEffect(() => {
    const stored = localStorage.getItem('mass_mail_accounts');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setConnectedAccounts(parsed);
        if (parsed.length > 0) setActiveAccountEmail(parsed[0].email);
      } catch (e) {}
    }

    const authSuccess = searchParams?.get('auth_success');
    const authError = searchParams?.get('auth_error');
    if (authSuccess === 'true') {
      const email = searchParams.get('email');
      const provider = searchParams.get('provider');
      if (email && provider) {
        const account = { email, provider };
        setConnectedAccounts(prev => {
          const exists = prev.find(a => a.email === email);
          const newAccounts = exists ? prev.map(a => a.email === email ? account : a) : [...prev, account];
          localStorage.setItem('mass_mail_accounts', JSON.stringify(newAccounts));
          return newAccounts;
        });
        setActiveAccountEmail(email);
        toast.success(`Successfully connected ${provider} account: ${email}`);
      }
      router.replace(window.location.pathname);
    } else if (authError) {
      toast.error(`Account connection failed: ${authError}`);
      router.replace(window.location.pathname);
    }
  }, [searchParams, router]);

  const handleConnectGoogle = () => {
    window.location.href = 'http://localhost:5000/api/v1/auth/login/google';
  };

  const handleConnectMicrosoft = () => {
    window.location.href = 'http://localhost:5000/api/v1/auth/login/microsoft';
  };

  const handleDisconnect = (email: string) => {
    setConnectedAccounts(prev => {
      const newAccounts = prev.filter(a => a.email !== email);
      localStorage.setItem('mass_mail_accounts', JSON.stringify(newAccounts));
      if (activeAccountEmail === email) {
        setActiveAccountEmail(newAccounts.length > 0 ? newAccounts[0].email : null);
      }
      return newAccounts;
    });
    toast.info(`Disconnected ${email}`);
  };

  const handleSmtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/v1/auth/smtp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...smtpConfig, email: smtpConfig.username })
      });
      if (!res.ok) throw new Error("Failed to save SMTP config");
      const data = await res.json();
      
      const account = { email: data.email, provider: data.provider };
      setConnectedAccounts(prev => {
        const exists = prev.find(a => a.email === account.email);
        const newAccounts = exists ? prev.map(a => a.email === account.email ? account : a) : [...prev, account];
        localStorage.setItem('mass_mail_accounts', JSON.stringify(newAccounts));
        return newAccounts;
      });
      setActiveAccountEmail(account.email);
      setShowSmtpForm(false);
      toast.success("SMTP Connected Successfully");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  // Processing state
  const [isSending, setIsSending] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stats, setStats] = useState({ total: 0, sent: 0, failed: 0, pending: 0 });
  const [logs, setLogs] = useState<{ id: string; email: string; status: 'success' | 'error' | 'pending'; time: string }[]>([]);

  // Refs for managing interval and current processing index
  const currentIndexRef = useRef(0);
  const sendingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const targetEmailsRef = useRef<string[]>([]);

  const handleStart = async () => {
    if (!recipients.trim()) {
      toast.error("Please enter at least one recipient.");
      return;
    }
    if (!subject.trim()) {
      toast.error("Subject is required.");
      return;
    }
    if (!body.trim()) {
      toast.error("Email body is required.");
      return;
    }

    // Parse recipients
    const parsedEmails = recipients
      .split(/[,;\n]/)
      .map(email => email.trim())
      .filter(email => email.length > 0 && email.includes('@'));

    if (parsedEmails.length === 0) {
      toast.error("No valid email addresses found.");
      return;
    }

    if (connectedAccounts.length === 0 || !activeAccountEmail) {
      toast.error("Please connect and select an Active Sender Account first!");
      return;
    }

    targetEmailsRef.current = parsedEmails;
    setStats({ total: parsedEmails.length, sent: 0, failed: 0, pending: parsedEmails.length });
    setProgress(0);
    setLogs([]);
    currentIndexRef.current = 0;
    setIsSending(true);
    setIsPaused(false);

    try {
      // 1. Prepare batch payload
      const payload = {
        emails: parsedEmails.map(email => ({
          senderUserId: activeAccountEmail,
          recipientEmail: email,
          subject: subject,
          htmlContent: body
        }))
      };

      // 2. Dispatch to backend
      const res = await fetch('http://localhost:5000/api/v1/emails/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error("Failed to queue emails on backend.");
      }
      
      toast.success(`Queued ${parsedEmails.length} emails for live dispatch!`);
    } catch (err: any) {
      toast.error(`API Error: ${err.message}`);
      setIsSending(false);
    }
  };

  const pollBackendLogs = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/v1/emails/logs?limit=100');
      if (!res.ok) return;
      const dbLogs = await res.json();

      // Find logs matching our target emails sent by this user
      let newSent = 0;
      let newFailed = 0;
      const formattedLogs: any[] = [];

      dbLogs.forEach((log: any) => {
        if (targetEmailsRef.current.includes(log.recipientEmail) && log.userId === activeAccountEmail) {
          if (log.status === 'success' || log.status === 'sent') newSent++;
          else newFailed++;
          
          formattedLogs.push({
            id: log.id,
            email: log.recipientEmail,
            status: (log.status === 'success' || log.status === 'sent') ? 'success' : 'error',
            time: new Date(log.sentAt).toLocaleTimeString()
          });
        }
      });

      setLogs(formattedLogs);
      const totalProcessed = newSent + newFailed;
      
      setStats({
        total: targetEmailsRef.current.length,
        sent: newSent,
        failed: newFailed,
        pending: targetEmailsRef.current.length - totalProcessed
      });

      setProgress(Math.round((totalProcessed / targetEmailsRef.current.length) * 100));

      if (totalProcessed >= targetEmailsRef.current.length) {
        if (sendingIntervalRef.current) clearInterval(sendingIntervalRef.current);
        setIsSending(false);
        setIsPaused(false);
        toast.success("Mass mail campaign completed!");
      }

    } catch (e) {
      console.error("Polling error", e);
    }
  };

  useEffect(() => {
    if (isSending && !isPaused) {
      // Poll every 3 seconds for real backend progress
      sendingIntervalRef.current = setInterval(pollBackendLogs, 3000);
    } else {
      if (sendingIntervalRef.current) clearInterval(sendingIntervalRef.current);
    }
    return () => {
      if (sendingIntervalRef.current) clearInterval(sendingIntervalRef.current);
    };
  }, [isSending, isPaused, activeAccountEmail]);



  const handlePause = () => setIsPaused(true);
  const handleResume = () => setIsPaused(false);
  const handleReset = () => {
    if (sendingIntervalRef.current) clearInterval(sendingIntervalRef.current);
    setIsSending(false);
    setIsPaused(false);
    setProgress(0);
    setStats({ total: 0, sent: 0, failed: 0, pending: 0 });
    setLogs([]);
    currentIndexRef.current = 0;
  };

  const fillMockData = () => {
    const mockEmails = Array.from({ length: 150 }, (_, i) => `candidate${i + 1}@example.com`).join(',\n');
    setRecipients(mockEmails);
    setSubject("Exclusive Opportunity: Join our Dynamic Engineering Team! 🚀");
    setBody("Hi there,\n\nWe came across your profile and were impressed by your background.\nWe are currently hiring for top-tier engineers to join our fast-growing startup.\n\nLet's chat!\n\nBest,\nTalent Acquisition Team");
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] p-4 lg:p-8 bg-default-50/50">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-background p-6 rounded-2xl border shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-default-900 flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              Mass Mail Campaign Testing
            </h1>
            <p className="text-default-500 text-sm mt-1">
              Test and simulate bulk email delivery performance, observe success rates, and monitor live logs.
            </p>
          </div>
          <button
            onClick={fillMockData}
            disabled={isSending}
            className="flex items-center gap-2 px-4 py-2 bg-default-100 hover:bg-default-200 text-default-700 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
          >
            <FileText className="h-4 w-4" />
            Load Mock Data
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Configuration */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-background rounded-2xl border shadow-sm overflow-hidden">
              <div className="border-b px-6 py-4 bg-default-50/50">
                <h2 className="text-sm font-bold text-default-800 uppercase tracking-wider flex items-center gap-2">
                  <Mail className="h-4 w-4 text-primary" />
                  Campaign Composer
                </h2>
              </div>
              
              <div className="p-6 space-y-5">
                {/* Recipients */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-default-700 uppercase tracking-wide flex justify-between">
                    <span>Recipients (CSV/Comma separated)</span>
                    <span className="text-default-400 font-normal">
                      {recipients.split(/[,;\n]/).filter(e => e.trim().includes('@')).length} valid emails
                    </span>
                  </label>
                  <textarea
                    value={recipients}
                    onChange={(e) => setRecipients(e.target.value)}
                    disabled={isSending}
                    placeholder="john@example.com, jane@example.com..."
                    className="w-full h-32 bg-default-50/50 border rounded-xl p-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none placeholder:text-default-400 font-medium disabled:opacity-60"
                  />
                </div>

                {/* Subject */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-default-700 uppercase tracking-wide">
                    Email Subject
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    disabled={isSending}
                    placeholder="Enter an engaging subject line..."
                    className="w-full bg-default-50/50 border rounded-xl px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all placeholder:text-default-400 font-medium disabled:opacity-60"
                  />
                </div>

                {/* Body */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-default-700 uppercase tracking-wide flex justify-between">
                    Email Body
                    <span className="text-primary cursor-pointer hover:underline normal-case">Use Template</span>
                  </label>
                  <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    disabled={isSending}
                    placeholder="Write your email content here..."
                    className="w-full h-48 bg-default-50/50 border rounded-xl p-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none placeholder:text-default-400 disabled:opacity-60"
                  />
                </div>
              </div>
            </div>

            {/* Test Settings */}
            <div className="bg-background rounded-2xl border shadow-sm p-6">
              <h3 className="text-sm font-bold text-default-800 uppercase tracking-wider flex items-center gap-2 mb-4">
                <Settings2 className="h-4 w-4 text-primary" />
                Simulation Settings
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-default-600">Delay per email (ms)</label>
                  <input
                    type="number"
                    value={delay}
                    onChange={(e) => setDelay(Number(e.target.value))}
                    disabled={isSending}
                    className="w-full bg-default-50 border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary disabled:opacity-60"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-default-600">Batch Size (Concurrent)</label>
                  <input
                    type="number"
                    value={batchSize}
                    onChange={(e) => setBatchSize(Number(e.target.value))}
                    disabled={isSending}
                    className="w-full bg-default-50 border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex items-center gap-3">
                {!isSending && progress === 0 && (
                  <button
                    onClick={handleStart}
                    className="flex-1 bg-primary hover:bg-primary/90 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-primary/25 transition-all flex items-center justify-center gap-2"
                  >
                    <Send className="h-5 w-5" />
                    Start Mass Mail Test
                  </button>
                )}

                {isSending && !isPaused && (
                  <button
                    onClick={handlePause}
                    className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-amber-500/25 transition-all flex items-center justify-center gap-2"
                  >
                    <PauseCircle className="h-5 w-5" />
                    Pause Test
                  </button>
                )}

                {isSending && isPaused && (
                  <button
                    onClick={handleResume}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2"
                  >
                    <PlayCircle className="h-5 w-5" />
                    Resume Test
                  </button>
                )}

                {(isSending || progress > 0) && (
                  <button
                    onClick={handleReset}
                    className="px-6 py-3 bg-default-100 hover:bg-default-200 text-default-700 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="h-5 w-5" />
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Live Status */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Account Connect / OAuth Section */}
            <div className="bg-background rounded-2xl border shadow-sm overflow-hidden">
              <div className="border-b px-6 py-4 bg-default-50/50 flex justify-between items-center">
                <h3 className="text-sm font-bold text-default-800 uppercase tracking-wider flex items-center gap-2">
                  <Unplug className="h-4 w-4 text-primary" />
                  Sender Accounts
                </h3>
                {connectedAccounts.length > 0 && (
                  <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200">
                    {connectedAccounts.length} Connected
                  </Badge>
                )}
              </div>
              <div className="p-6 space-y-6">
                
                {/* Active Sender Selection */}
                {connectedAccounts.length > 0 && (
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-default-700 uppercase tracking-wide">
                      Active Sender (Default)
                    </label>
                    <select
                      value={activeAccountEmail || ''}
                      onChange={(e) => setActiveAccountEmail(e.target.value)}
                      className="w-full bg-default-50 border rounded-xl px-3 py-2.5 text-sm outline-none focus:border-primary transition-all font-medium"
                    >
                      {connectedAccounts.map((acc, idx) => (
                        <option key={idx} value={acc.email}>
                          {acc.email} ({acc.provider})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Connected Accounts List */}
                {connectedAccounts.length > 0 && (
                  <div className="space-y-3 border-t pt-4">
                    <p className="text-xs font-bold text-default-500 uppercase">Connected Accounts</p>
                    {connectedAccounts.map((acc, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-default-50 border rounded-xl">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                            <Mail className="h-4 w-4 text-primary" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-default-900 truncate">{acc.email}</p>
                            <p className="text-[10px] text-default-500 uppercase">{acc.provider}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDisconnect(acc.email)}
                          className="text-xs font-bold text-red-500 hover:text-red-600 px-2 py-1 hover:bg-red-50 rounded transition-colors"
                        >
                          Disconnect
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Connection Buttons */}
                <div className="space-y-3 border-t pt-4">
                  <p className="text-xs text-default-500 font-medium mb-3">
                    Add another account to send from:
                  </p>
                  <button
                    onClick={handleConnectGoogle}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 font-bold text-sm rounded-xl transition-all shadow-sm"
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                      <path d="M1 1h22v22H1z" fill="none"/>
                    </svg>
                    Connect Google Workspace
                  </button>
                  <button
                    onClick={handleConnectMicrosoft}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#00a4ef] hover:bg-[#0092d6] text-white font-bold text-sm rounded-xl transition-all shadow-sm"
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" xmlns="http://www.w3.org/2000/svg">
                      <path d="M11.4 24H0V12.6h11.4V24zM24 24H12.6V12.6H24V24zM11.4 11.4H0V0h11.4v11.4zM24 11.4H12.6V0H24v11.4z"/>
                    </svg>
                    Connect Microsoft Outlook
                  </button>
                  <button
                    onClick={() => setShowSmtpForm(!showSmtpForm)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm rounded-xl transition-all shadow-sm"
                  >
                    <Settings2 className="w-5 h-5" />
                    Connect Custom SMTP
                  </button>
                </div>

                {/* SMTP Form */}
                {showSmtpForm && (
                  <form onSubmit={handleSmtpSubmit} className="mt-4 space-y-3 bg-default-50 border p-4 rounded-xl">
                    <p className="text-xs font-bold text-default-800 uppercase border-b pb-2 mb-3">SMTP Configuration</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-default-600 uppercase">Host</label>
                        <input required type="text" value={smtpConfig.host} onChange={e => setSmtpConfig({...smtpConfig, host: e.target.value})} className="w-full bg-white border rounded px-2 py-1.5 text-xs outline-none focus:border-primary" placeholder="smtp.example.com" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-default-600 uppercase">Port</label>
                        <input required type="number" value={smtpConfig.port} onChange={e => setSmtpConfig({...smtpConfig, port: Number(e.target.value)})} className="w-full bg-white border rounded px-2 py-1.5 text-xs outline-none focus:border-primary" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-default-600 uppercase">Username (Email)</label>
                      <input required type="email" value={smtpConfig.username} onChange={e => setSmtpConfig({...smtpConfig, username: e.target.value})} className="w-full bg-white border rounded px-2 py-1.5 text-xs outline-none focus:border-primary" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-default-600 uppercase">Password / App Password</label>
                      <input required type="password" value={smtpConfig.password} onChange={e => setSmtpConfig({...smtpConfig, password: e.target.value})} className="w-full bg-white border rounded px-2 py-1.5 text-xs outline-none focus:border-primary" />
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <input type="checkbox" id="secureSmtp" checked={smtpConfig.secure} onChange={e => setSmtpConfig({...smtpConfig, secure: e.target.checked})} className="rounded text-primary focus:ring-primary" />
                      <label htmlFor="secureSmtp" className="text-xs font-medium text-default-600">Use Secure Connection (TLS/SSL)</label>
                    </div>
                    <div className="pt-2">
                      <button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-2 rounded-lg text-sm transition-colors">
                        Save & Connect SMTP
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-background rounded-2xl border shadow-sm p-4 flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-blue-50 flex items-center justify-center">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <div className="text-xs font-bold text-default-500 uppercase tracking-wider">Total Target</div>
                  <div className="text-2xl font-extrabold text-default-900">{stats.total}</div>
                </div>
              </div>
              <div className="bg-background rounded-2xl border shadow-sm p-4 flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-amber-50 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <div className="text-xs font-bold text-default-500 uppercase tracking-wider">Pending</div>
                  <div className="text-2xl font-extrabold text-default-900">{stats.pending}</div>
                </div>
              </div>
              <div className="bg-background rounded-2xl border shadow-sm p-4 flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-emerald-50 flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <div className="text-xs font-bold text-default-500 uppercase tracking-wider">Sent successfully</div>
                  <div className="text-2xl font-extrabold text-default-900">{stats.sent}</div>
                </div>
              </div>
              <div className="bg-background rounded-2xl border shadow-sm p-4 flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-red-50 flex items-center justify-center">
                  <XCircle className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <div className="text-xs font-bold text-default-500 uppercase tracking-wider">Failed</div>
                  <div className="text-2xl font-extrabold text-default-900">{stats.failed}</div>
                </div>
              </div>
            </div>

            {/* Progress Section */}
            <div className="bg-background rounded-2xl border shadow-sm p-6 space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <h3 className="text-sm font-bold text-default-800 uppercase tracking-wider">Live Progress</h3>
                  <p className="text-xs text-default-500 mt-1">Delivery status in real-time</p>
                </div>
                <div className="text-2xl font-extrabold text-primary">{progress}%</div>
              </div>
              
              <div className="h-4 bg-default-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-primary to-blue-500 transition-all duration-300 ease-out relative"
                  style={{ width: `${progress}%` }}
                >
                  <div className="absolute inset-0 bg-white/20 animate-pulse" />
                </div>
              </div>
              
              {isSending && !isPaused && (
                <div className="flex items-center gap-2 text-xs font-semibold text-primary animate-pulse">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Processing batch...
                </div>
              )}
              {isPaused && (
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-600">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Paused
                </div>
              )}
            </div>

            {/* Live Logs */}
            <div className="bg-background rounded-2xl border shadow-sm flex flex-col h-[400px]">
              <div className="border-b px-6 py-4 bg-default-50/50 flex justify-between items-center shrink-0">
                <h3 className="text-sm font-bold text-default-800 uppercase tracking-wider">Activity Log</h3>
                <Badge className="bg-default-200 text-default-700 hover:bg-default-300">
                  {logs.length} events
                </Badge>
              </div>
              
              <div className="p-4 overflow-y-auto flex-1 space-y-2 bg-default-50/20">
                {logs.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-default-400">
                    <Mail className="h-8 w-8 mb-2 opacity-50" />
                    <p className="text-sm">Logs will appear here once the test starts.</p>
                  </div>
                ) : (
                  logs.map((log) => (
                    <div 
                      key={log.id} 
                      className="flex items-center gap-3 p-3 bg-background border rounded-xl text-sm animate-in fade-in slide-in-from-bottom-2 duration-300"
                    >
                      <div className="shrink-0">
                        {log.status === 'success' ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-default-800 truncate">
                          {log.email}
                        </p>
                        <p className="text-xs text-default-500">
                          {log.status === 'success' ? 'Delivered successfully' : 'SMTP Connection Failed'}
                        </p>
                      </div>
                      <div className="text-xs text-default-400 shrink-0 font-medium">
                        {log.time}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
