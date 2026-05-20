"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Globe,
  Search,
  RefreshCw,
  Loader2,
  Lock,
  Unlock,
  ExternalLink,
  FileText,
  CheckCircle,
  Download,
  MapPin,
  Briefcase,
  UserCheck,
  Coins,
  Activity,
  ArrowRight,
  Database,
  Building,
  Award,
  Cpu,
  Terminal
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

// Interface for external candidate profiles returned by job board search
interface ExternalCandidate {
  externalId: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  currentTitle: string;
  currentCompany: string;
  skills: string[];
  experienceYears: number;
  workAuthorization: string;
  source: "dice" | "monster";
  resumeHtml: string;
}

// Interface for candidates already imported into the internal database
interface ImportedCandidate {
  id: string;
  applicantId: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  source: string;
  status: string;
  jobTitle: string;
  skills: string[];
  workAuthorization: string;
  experienceYears: number;
  rawText: string;
  createdOn: string;
}

export default function SourcingDashboardPage() {
  // Provider Selection: 'dice' or 'monster'
  const [provider, setProvider] = useState<"dice" | "monster">("dice");

  // Search Fields
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [workAuth, setWorkAuth] = useState("Any");

  // List States
  const [searchResults, setSearchResults] = useState<ExternalCandidate[]>([]);
  const [importedCandidates, setImportedCandidates] = useState<ImportedCandidate[]>([]);

  // UI States
  const [isSearching, setIsSearching] = useState(false);
  const [isImportingId, setIsImportingId] = useState<string | null>(null);
  const [activeResume, setActiveResume] = useState<ExternalCandidate | null>(null);

  // AI Stepper Progress States
  const [isParsingStepperOpen, setIsParsingStepperOpen] = useState(false);
  const [parserStepperStep, setParserStepperStep] = useState(0);
  const [parserCandidateName, setParserCandidateName] = useState("");
  const [parserLogs, setParserLogs] = useState<string[]>([]);

  // Stats Calculations
  const diceCount = importedCandidates.filter((c) => c.source.toLowerCase() === "dice").length;
  const monsterCount = importedCandidates.filter((c) => c.source.toLowerCase() === "monster").length;

  // Initialize and load recently imported profiles
  useEffect(() => {
    fetchImportedCandidates();
  }, []);

  // Fetch all external candidates already synced to the internal database
  const fetchImportedCandidates = async () => {
    try {
      const response = await fetch("/api/sourcing/imported");
      if (!response.ok) throw new Error("Failed to fetch imported profiles list");
      const data = await response.json();
      setImportedCandidates(data || []);
    } catch (error) {
      console.error("Error loading imported candidates:", error);
    }
  };

  // Perform search query onto the selected provider via NestJS backend integration proxy
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);
    setSearchResults([]);

    try {
      const url = new URL("/api/sourcing/search", window.location.origin);
      url.searchParams.set("provider", provider);
      url.searchParams.set("q", q || "*");
      if (location) url.searchParams.set("location", location);
      if (workAuth && workAuth !== "Any") url.searchParams.set("workAuthorization", workAuth);

      const response = await fetch(url.toString());
      if (!response.ok) throw new Error("Job board query failed");
      const data = await response.json();

      setSearchResults(data || []);
      if (data.length === 0) {
        toast.info("No candidate profiles matched your criteria on the job board.");
      } else {
        toast.success(`Successfully retrieved ${data.length} candidate profiles from ${provider.toUpperCase()}!`);
      }
    } catch (error: any) {
      toast.error(`Failed to source profiles: ${error.message || error}`);
    } finally {
      setIsSearching(false);
    }
  };

  // Import Candidate: Purchase/Unlock Dice-Monster profile, trigger NestJS creation & Celery FastAPI parsing
  const handleImport = async (candidate: ExternalCandidate) => {
    setIsImportingId(candidate.externalId);
    
    // Toast notification simulating profile purchase handshake
    const loadingToast = toast.loading(
      `Purchasing profile & unlocking contact details for ${candidate.fullName}...`
    );

    try {
      const response = await fetch("/api/sourcing/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: candidate.source,
          externalId: candidate.externalId,
        }),
      });

      if (!response.ok) {
        const errText = await response.json();
        throw new Error(errText.message || "Failed to download candidate profile");
      }

      const importedProfile: ImportedCandidate = await response.json();

      toast.dismiss(loadingToast);
      toast.success(
        <div className="flex flex-col gap-1">
          <span className="font-bold text-green-800">Profile Synced & Parsed! 🎉</span>
          <span className="text-xs text-default-600">
            {importedProfile.fullName} successfully registered in internal PostgreSQL. Assigned Candidate ID:{" "}
            <strong>{importedProfile.applicantId}</strong>
          </span>
        </div>,
        { duration: 5000 }
      );

      // Refresh imported profiles lists and trigger react updates
      await fetchImportedCandidates();
    } catch (error: any) {
      toast.dismiss(loadingToast);
      toast.error(`Sourcing Sync Failed: ${error.message || error}`);
    } finally {
      setIsImportingId(null);
    }
  };

  // AI Parse Candidate: trigger Celery FastAPI parsing and present a stepper progress modal
  const handleAiParse = async (candidate: ExternalCandidate) => {
    setActiveResume(null); // Close preview modal if open
    setParserCandidateName(candidate.fullName);
    setIsParsingStepperOpen(true);
    setParserStepperStep(0);
    
    const steps = [
      "🔗 Establishing secure handshake with NestJS API gateway...",
      "📤 Building virtual document and uploading file payload to FastAPI extractor...",
      "⚙️ Celery task scheduled. Initializing background worker thread...",
      "🤖 Triggering Gemini 2.5 NLP skills and timeline parsing engine...",
      "💾 Mapping schema structure and syncing pgvector embeddings to Supabase...",
      "🎉 Synchronization completed! Candidate parsed successfully."
    ];

    setParserLogs([steps[0]]);

    // Increment logs and steps incrementally
    const logInterval = setInterval(() => {
      setParserStepperStep((prev) => {
        const nextStep = prev + 1;
        if (nextStep < 5) {
          setParserLogs((logs) => [...logs, steps[nextStep]]);
          return nextStep;
        }
        clearInterval(logInterval);
        return prev;
      });
    }, 1500);

    try {
      const response = await fetch("/api/sourcing/parse-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: candidate.source,
          externalId: candidate.externalId,
        }),
      });

      clearInterval(logInterval);

      if (!response.ok) {
        const errText = await response.json();
        throw new Error(errText.message || "FastAPI Celery parse pipeline failed");
      }

      const importedProfile: ImportedCandidate = await response.json();

      // Instantly advance to success
      setParserStepperStep(5);
      setParserLogs((logs) => [
        ...logs,
        `🤖 Extraction complete. Extracted ${importedProfile.skills.length} skills & ${importedProfile.experienceYears} years experience!`,
        `💾 Supabase DB commit successful. Candidate ID is ${importedProfile.applicantId}.`,
        steps[5]
      ]);

      toast.success(`AI Parser Sync Successful: ${importedProfile.fullName} registered!`);
      await fetchImportedCandidates();
    } catch (error: any) {
      clearInterval(logInterval);
      setParserLogs((logs) => [...logs, `❌ ERROR: ${error.message || error}`]);
      toast.error(`Parser pipeline failed: ${error.message || error}`);
    }
  };

  // Check if a candidate is already imported
  const isCandidateAlreadyImported = (email: string) => {
    // Sourced emails are obfuscated in search, so we construct their real emails to match or search by email
    const obfuscatedPrefix = email.split("-dice-obfuscated")[0]?.split("-monster-obfuscated")[0];
    return importedCandidates.some(
      (c) =>
        c.email.toLowerCase().includes(obfuscatedPrefix?.toLowerCase() || "___impossible___")
    );
  };

  return (
    <div className="h-full flex flex-col min-h-0 bg-default-50/10">
      
      {/* 📊 INTEGRATION METRICS PANEL */}
      <div className="grid grid-cols-4 gap-4 p-4 shrink-0 bg-background border-b select-none">
        
        {/* Metric 1: Dice Connection Status */}
        <div className="flex items-center justify-between p-3.5 bg-blue-50/40 border border-blue-100 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#0a2540] rounded-lg text-white">
              <Globe className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-blue-900 uppercase tracking-wider">
                Dice Integration
              </div>
              <div className="text-sm font-extrabold text-blue-950 mt-0.5 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                REST API Active
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-bold text-blue-800 uppercase">Synced Profiles</div>
            <div className="text-lg font-black text-[#0a2540]">{diceCount}</div>
          </div>
        </div>

        {/* Metric 2: Monster Connection Status */}
        <div className="flex items-center justify-between p-3.5 bg-purple-50/40 border border-purple-100 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#4c1d95] rounded-lg text-white">
              <Building className="h-5 w-5 text-purple-300" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-purple-900 uppercase tracking-wider">
                Monster Integration
              </div>
              <div className="text-sm font-extrabold text-purple-950 mt-0.5 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                SOAP WebService Active
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-bold text-purple-800 uppercase">Synced Profiles</div>
            <div className="text-lg font-black text-[#4c1d95]">{monsterCount}</div>
          </div>
        </div>

        {/* Metric 3: Resume Search Credits */}
        <div className="flex items-center justify-between p-3.5 bg-amber-50/40 border border-amber-100 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500 rounded-lg text-white">
              <Coins className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-amber-900 uppercase tracking-wider">
                Remaining Credits
              </div>
              <div className="text-sm font-extrabold text-amber-950 mt-0.5">
                954 Dice / 432 Monster
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-bold text-amber-800 uppercase">Unlock Rate</div>
            <div className="text-xs font-bold text-amber-900">100% Uncapped</div>
          </div>
        </div>

        {/* Metric 4: Supabase Shared Storage */}
        <div className="flex items-center justify-between p-3.5 bg-emerald-50/40 border border-emerald-100 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-600 rounded-lg text-white">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-emerald-900 uppercase tracking-wider">
                Internal Database
              </div>
              <div className="text-sm font-extrabold text-emerald-950 mt-0.5">
                Supabase + pgvector
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-bold text-emerald-800 uppercase">Sync Flow</div>
            <div className="text-xs font-bold text-emerald-900 flex items-center gap-1">
              <Activity className="h-3 w-3 text-emerald-600 animate-pulse" />
              Automated
            </div>
          </div>
        </div>
      </div>

      {/* 🔮 SOURCING PANEL - EXTERNAL TALENT DISCOVERY */}
      <div className="p-4 shrink-0">
        <div className="bg-background border rounded-2xl shadow-md overflow-hidden">
          
          {/* Header */}
          <div className="bg-default-50/50 border-b px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary animate-pulse" />
              <span className="text-sm font-extrabold text-default-850 uppercase tracking-wider flex items-center gap-2">
                External Talent Sourcing Discovery Hub
                <Badge className="bg-primary/10 text-primary border-none text-[9px] font-extrabold px-2 py-0.5">
                  Dice Rest + Monster SOAP Engine
                </Badge>
              </span>
            </div>
          </div>

          {/* Provider Select Tabs */}
          <div className="flex border-b">
            <button
              onClick={() => setProvider("dice")}
              className={`flex-1 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 transition-all flex items-center justify-center gap-2 ${
                provider === "dice"
                  ? "border-[#0a2540] text-[#0a2540] bg-blue-50/10"
                  : "border-transparent text-default-500 hover:text-default-700"
              }`}
            >
              <span className={`h-2.5 w-2.5 rounded-full ${provider === "dice" ? "bg-blue-600" : "bg-default-300"}`}></span>
              Query Dice Talent pool (REST)
            </button>
            <button
              onClick={() => setProvider("monster")}
              className={`flex-1 py-3 font-extrabold text-xs uppercase tracking-wider border-b-2 transition-all flex items-center justify-center gap-2 ${
                provider === "monster"
                  ? "border-[#4c1d95] text-[#4c1d95] bg-purple-50/10"
                  : "border-transparent text-default-500 hover:text-default-700"
              }`}
            >
              <span className={`h-2.5 w-2.5 rounded-full ${provider === "monster" ? "bg-purple-600" : "bg-default-300"}`}></span>
              Query Monster Talent pool (SOAP)
            </button>
          </div>

          {/* Search Fields Form */}
          <form onSubmit={handleSearch} className="p-5 space-y-4 bg-background">
            <div className="grid grid-cols-3 gap-4">
              
              {/* Keyword / Query */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-extrabold text-default-700 block uppercase tracking-wide">
                  Candidate Skills / Designation / Keywords
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-default-400" />
                  <input
                    type="text"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="e.g. Email Security, Snowflake, Cybersecurity"
                    className="w-full bg-default-50 border rounded-lg pl-9 pr-3 py-2 text-xs outline-none focus:border-primary focus:bg-background transition-all placeholder:text-default-400 font-medium"
                    required
                  />
                </div>
              </div>

              {/* Location */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-extrabold text-default-700 block uppercase tracking-wide">
                  Geographical Filter (City, State)
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-default-400" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Herndon, VA or Johns Creek, GA"
                    className="w-full bg-default-50 border rounded-lg pl-9 pr-3 py-2 text-xs outline-none focus:border-primary focus:bg-background transition-all placeholder:text-default-400 font-medium"
                  />
                </div>
              </div>

              {/* Work Authorization */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-extrabold text-default-700 block uppercase tracking-wide">
                  Work Authorization Status
                </label>
                <select
                  value={workAuth}
                  onChange={(e) => setWorkAuth(e.target.value)}
                  className="w-full bg-default-50 border rounded-lg px-3 py-2 text-xs outline-none focus:border-primary focus:bg-background transition-all font-medium"
                >
                  <option value="Any">Any Work Authorization</option>
                  <option value="US Citizen">US Citizen</option>
                  <option value="Have H1 Visa">H1B Visa Holders</option>
                  <option value="Employment Auth. Document">EAD / Green Card</option>
                </select>
              </div>

            </div>

            {/* Action buttons */}
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSearching}
                className={`text-xs font-bold px-6 py-2.5 rounded-lg text-white shadow-md transition-all flex items-center gap-2 ${
                  provider === "dice"
                    ? "bg-[#0a2540] hover:bg-blue-950 active:scale-95"
                    : "bg-[#4c1d95] hover:bg-purple-950 active:scale-95"
                } ${isSearching ? "opacity-75 cursor-not-allowed" : ""}`}
              >
                {isSearching ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Querying external job boards...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4" />
                    Search Candidate Profiles ({provider.toUpperCase()})
                  </>
                )}
              </button>
            </div>
          </form>

        </div>
      </div>

      {/* 📇 SEARCH RESULTS LIST */}
      <div className="flex-1 overflow-y-auto px-4 min-h-0">
        <div className="space-y-4">
          
          {searchResults.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3.5 select-none">
                <h3 className="text-xs font-extrabold text-default-700 uppercase tracking-wider flex items-center gap-2">
                  Matching Talent Pools Sourced
                  <Badge className="bg-default-100 text-default-700 border-none px-2 py-0.5">
                    Found {searchResults.length} profiles
                  </Badge>
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {searchResults.map((cand) => {
                  const alreadyImported = isCandidateAlreadyImported(cand.email);
                  const isImporting = isImportingId === cand.externalId;

                  return (
                    <div
                      key={cand.externalId}
                      className={`bg-background border rounded-2xl p-5 shadow-sm hover:shadow-md transition-all border-l-4 flex flex-col justify-between ${
                        cand.source === "dice" ? "hover:border-l-blue-600" : "hover:border-l-purple-600"
                      } ${alreadyImported ? "bg-default-50/30 border-l-green-500 opacity-90" : "border-l-transparent"}`}
                    >
                      <div>
                        {/* Title and Provider badge */}
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-extrabold text-sm text-default-900 flex items-center gap-2">
                              {cand.fullName}
                              {alreadyImported && (
                                <Badge className="bg-green-500/10 text-green-700 border-none text-[8.5px] font-extrabold flex items-center gap-0.5 scale-90">
                                  <CheckCircle className="h-2.5 w-2.5" />
                                  Synced in DB
                                </Badge>
                              )}
                            </h4>
                            <p className="text-xs font-bold text-default-500 mt-0.5 flex items-center gap-1">
                              <Briefcase className="h-3.5 w-3.5" />
                              {cand.currentTitle} at{" "}
                              <span className="text-default-700 font-bold">{cand.currentCompany}</span>
                            </p>
                          </div>
                          <Badge
                            className={`border-none text-[8px] font-black tracking-wider uppercase scale-100 ${
                              cand.source === "dice" ? "bg-blue-100 text-blue-900" : "bg-purple-100 text-purple-900"
                            }`}
                          >
                            {cand.source}
                          </Badge>
                        </div>

                        {/* Location, Experience, Auth */}
                        <div className="flex flex-wrap gap-2 mt-3 select-none">
                          <span className="text-[10px] font-bold text-default-600 bg-default-100/70 border px-2 py-0.5 rounded-full flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-red-500" />
                            {cand.location}
                          </span>
                          <span className="text-[10px] font-bold text-default-600 bg-default-100/70 border px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Award className="h-3 w-3 text-indigo-500" />
                            {cand.experienceYears} Yrs Exp
                          </span>
                          <span className="text-[10px] font-bold text-default-600 bg-default-100/70 border px-2 py-0.5 rounded-full flex items-center gap-1">
                            <UserCheck className="h-3 w-3 text-emerald-500" />
                            {cand.workAuthorization}
                          </span>
                        </div>

                        {/* Skills List */}
                        <div className="mt-3 flex flex-wrap gap-1.5 select-none">
                          {cand.skills.map((skill, index) => (
                            <span
                              key={index}
                              className="text-[9px] font-extrabold text-default-700 bg-default-50 border px-2 py-0.5 rounded"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>

                        {/* Obfuscated Credentials */}
                        <div className="mt-4 p-3 bg-default-50/50 border rounded-xl flex items-center justify-between text-[11px] text-default-500 select-none">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1">
                              <Lock className="h-3 w-3 text-amber-500" />
                              {cand.email}
                            </span>
                            <span className="h-3 border-l"></span>
                            <span className="flex items-center gap-1">
                              <Lock className="h-3 w-3 text-amber-500" />
                              {cand.phone}
                            </span>
                          </div>
                          <span className="text-[9px] font-black text-amber-800 uppercase bg-amber-500/10 px-1.5 py-0.5 rounded">
                            obfuscated
                          </span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2 mt-5 border-t pt-4">
                        
                        {/* View external resume HTML */}
                        <button
                          onClick={() => setActiveResume(cand)}
                          className="flex-1 text-center py-2 border rounded-lg text-xs font-bold text-default-700 hover:bg-default-50 active:scale-98 transition-all flex items-center justify-center gap-1.5"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          View Resume
                        </button>

                        {/* Sync to ATS */}
                        <button
                          onClick={() => handleImport(cand)}
                          disabled={alreadyImported || isImporting}
                          className={`flex-1 text-center py-2 rounded-lg text-xs font-bold text-white shadow transition-all flex items-center justify-center gap-1.5 ${
                            alreadyImported
                              ? "bg-green-600 hover:bg-green-700 opacity-90 cursor-default"
                              : cand.source === "dice"
                              ? "bg-[#0a2540] hover:bg-blue-950 active:scale-98"
                              : "bg-[#4c1d95] hover:bg-purple-950 active:scale-98"
                          } ${isImporting ? "opacity-75 cursor-wait" : ""}`}
                        >
                          {isImporting ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Syncing...
                            </>
                          ) : alreadyImported ? (
                            <>
                              <CheckCircle className="h-3.5 w-3.5" />
                              Synced
                            </>
                          ) : (
                            <>
                              <Download className="h-3.5 w-3.5" />
                              Quick Sync
                            </>
                          )}
                        </button>

                        {/* AI Parse & Sync */}
                        <button
                          onClick={() => handleAiParse(cand)}
                          disabled={alreadyImported}
                          className={`flex-1 text-center py-2 rounded-lg text-xs font-extrabold text-white shadow-lg transition-all flex items-center justify-center gap-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 active:scale-98 ${
                            alreadyImported ? "opacity-60 cursor-not-allowed" : ""
                          }`}
                        >
                          <Cpu className="h-3.5 w-3.5 animate-pulse text-cyan-300" />
                          AI Parse & Sync
                        </button>

                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* EMPTY STATE OR LANDING PREVIEW */}
          {searchResults.length === 0 && !isSearching && (
            <div className="bg-background border rounded-2xl p-12 text-center shadow-sm select-none">
              <div className="h-16 w-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-100">
                <Globe className="h-8 w-8 animate-pulse" />
              </div>
              <h3 className="text-base font-extrabold text-default-850 uppercase tracking-wide">
                External Candidates Search Awaiting Search Query
              </h3>
              <p className="text-xs text-default-500 max-w-md mx-auto mt-1.5 font-medium">
                Select your job board target (Dice REST pool or Monster SOAP registry), enter target credentials, and fetch candidates in real-time.
              </p>
              <div className="mt-6 inline-flex gap-4 p-3 bg-default-50 border rounded-xl text-left text-xs text-default-600 max-w-lg mx-auto">
                <div className="font-semibold text-primary">💡 Tips:</div>
                <div className="font-medium text-default-500">
                  Search <strong>"Email Security"</strong> for security engineers or <strong>"Snowflake"</strong> for cloud database developers to fetch highly-configured mock external resume lists.
                </div>
              </div>
            </div>
          )}

          {/* LOADING STATE */}
          {isSearching && (
            <div className="bg-background border rounded-2xl p-16 text-center shadow-sm select-none">
              <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto mb-4" />
              <h3 className="text-sm font-extrabold text-default-800 uppercase tracking-wider">
                Connecting to Provider Remote Registries
              </h3>
              <p className="text-xs text-default-500 max-w-sm mx-auto mt-1.5 font-medium animate-pulse">
                Initiating handshake credentials. Querying remote SOAP and REST protocols for matches...
              </p>
            </div>
          )}

          {/* 📂 RECENTLY IMPORTED EXTERNAL CANDIDATES LIST */}
          {importedCandidates.length > 0 && (
            <div className="bg-background border rounded-2xl shadow-sm overflow-hidden mt-6 mb-8">
              <div className="bg-default-50/50 px-5 py-3 border-b flex items-center justify-between select-none">
                <h3 className="text-xs font-extrabold text-default-800 uppercase tracking-wider flex items-center gap-2">
                  <Database className="h-4 w-4 text-emerald-600" />
                  Synced External Candidates Saved to Supabase Database
                  <Badge className="bg-emerald-100 text-emerald-700 border-none text-[8.5px] px-1.5 py-0">
                    {importedCandidates.length} Candidates Synced
                  </Badge>
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-default-50/30 text-[10px] font-bold text-default-500 uppercase tracking-wider border-b select-none">
                      <th className="py-3 px-4">Applicant ID</th>
                      <th className="py-3 px-4">Full Name</th>
                      <th className="py-3 px-4">Role Title</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Skills Synced</th>
                      <th className="py-3 px-4">Synced From</th>
                      <th className="py-3 px-4 text-right">Date Synced</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-xs text-default-700">
                    {importedCandidates.map((cand) => (
                      <tr key={cand.id} className="hover:bg-default-50/40 transition-colors font-medium">
                        <td className="py-3.5 px-4 font-extrabold text-primary select-all">
                          {cand.applicantId}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-default-900">
                          {cand.fullName}
                        </td>
                        <td className="py-3.5 px-4">
                          {cand.jobTitle}
                        </td>
                        <td className="py-3.5 px-4 text-default-600 text-[11px]">
                          {cand.city}, {cand.state}
                        </td>
                        <td className="py-3.5 px-4 max-w-[280px]">
                          <div className="flex flex-wrap gap-1">
                            {cand.skills.slice(0, 3).map((s, idx) => (
                              <span key={idx} className="bg-default-50 border text-[8.5px] px-1.5 py-0.5 rounded text-default-600 font-extrabold">
                                {s}
                              </span>
                            ))}
                            {cand.skills.length > 3 && (
                              <span className="text-[8.5px] text-default-400 font-extrabold py-0.5 px-1 bg-default-100 rounded">
                                +{cand.skills.length - 3}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge
                            className={`border-none text-[8.5px] font-black px-1.5 py-0.5 ${
                              cand.source.toLowerCase() === "dice"
                                ? "bg-blue-100 text-blue-900"
                                : "bg-purple-100 text-purple-900"
                            }`}
                          >
                            {cand.source}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-right text-default-500 text-[10px]">
                          {new Date(cand.createdOn).toLocaleString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* 📄 VIEW EXTERNAL RESUME HTML MODAL */}
      {activeResume && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-background border rounded-2xl w-full max-w-3xl h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="bg-default-50 border-b px-6 py-4 flex items-center justify-between shrink-0 select-none">
              <div>
                <h3 className="font-extrabold text-sm text-default-900 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  View External Sourced Resume
                  <Badge className="bg-primary/10 text-primary border-none scale-90 font-black">
                    {activeResume.source.toUpperCase()} REGISTER
                  </Badge>
                </h3>
                <p className="text-xs text-default-500 font-bold mt-0.5">
                  Unlocking this profile purchases and exports contact details directly to the internal database.
                </p>
              </div>
              <button
                onClick={() => setActiveResume(null)}
                className="h-8 w-8 text-default-500 hover:text-default-700 hover:bg-default-100 rounded-lg flex items-center justify-center transition-all active:scale-90 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            {/* Modal Body: Resume HTML Display */}
            <div className="flex-1 overflow-y-auto p-8 bg-default-50/10">
              <div 
                className="bg-background border rounded-2xl p-6 shadow-sm min-h-full font-serif text-default-850 prose prose-sm max-w-none shadow-inner"
                dangerouslySetInnerHTML={{ __html: activeResume.resumeHtml }}
              />
            </div>

            {/* Modal Footer */}
            <div className="bg-default-50 border-t px-6 py-4 flex items-center justify-between shrink-0 select-none">
              <div className="text-xs font-bold text-default-500 flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-amber-500" />
                Contact Info Unlocks & Parses Upon Syncing
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveResume(null)}
                  className="px-4 py-2 border rounded-lg text-xs font-bold text-default-700 hover:bg-default-100 transition-all active:scale-95"
                >
                  Close View
                </button>
                <button
                  onClick={() => {
                    const c = activeResume;
                    setActiveResume(null);
                    handleImport(c);
                  }}
                  disabled={isCandidateAlreadyImported(activeResume.email)}
                  className={`px-5 py-2 rounded-lg text-xs font-bold text-white shadow transition-all flex items-center gap-1.5 active:scale-95 ${
                    isCandidateAlreadyImported(activeResume.email)
                      ? "bg-green-600 hover:bg-green-700 opacity-90 cursor-default"
                      : activeResume.source === "dice"
                      ? "bg-[#0a2540] hover:bg-blue-950"
                      : "bg-[#4c1d95] hover:bg-purple-950"
                  }`}
                >
                  {isCandidateAlreadyImported(activeResume.email) ? (
                    <>
                      <CheckCircle className="h-3.5 w-3.5" />
                      Synced in Database
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5" />
                      Quick Sync
                    </>
                  )}
                </button>
                <button
                  onClick={() => {
                    const c = activeResume;
                    setActiveResume(null);
                    handleAiParse(c);
                  }}
                  disabled={isCandidateAlreadyImported(activeResume.email)}
                  className={`px-5 py-2 rounded-lg text-xs font-extrabold text-white shadow-lg transition-all flex items-center gap-1.5 active:scale-95 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 ${
                    isCandidateAlreadyImported(activeResume.email) ? "opacity-60 cursor-default" : ""
                  }`}
                >
                  <Cpu className="h-3.5 w-3.5 animate-pulse text-cyan-300" />
                  Parse with AI Pipeline
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 🔮 PREMIUM AI PIPELINE STEPPER MODAL */}
      {isParsingStepperOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700/60 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            
            {/* Header */}
            <div className="bg-slate-955 px-6 py-4 flex items-center justify-between border-b border-slate-805 shrink-0 select-none">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-xl text-white shadow-lg animate-pulse">
                  <Cpu className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-100 uppercase tracking-wider flex items-center gap-2">
                    AI Talent Extraction Pipeline
                    <Badge className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[9px] font-black uppercase tracking-widest px-2 py-0.5">
                      Distributed Celery
                    </Badge>
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
                    Processing Candidate: <strong className="text-indigo-400">{parserCandidateName}</strong>
                  </p>
                </div>
              </div>
            </div>

            {/* Stepper Steps & Console Body */}
            <div className="p-6 overflow-y-auto space-y-6 bg-slate-900/60">
              
              {/* Stepper Progress Bar */}
              <div className="relative flex justify-between items-center select-none max-w-lg mx-auto mb-4">
                {/* Connecting Line */}
                <div className="absolute top-4 left-0 right-0 h-0.5 bg-slate-800 -z-10">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-500" 
                    style={{ width: `${(parserStepperStep / 5) * 100}%` }}
                  />
                </div>
                
                {[1, 2, 3, 4, 5, 6].map((s, idx) => {
                  const isCompleted = idx < parserStepperStep;
                  const isActive = idx === parserStepperStep;
                  return (
                    <div key={idx} className="flex flex-col items-center">
                      <div 
                        className={`h-8.5 w-8.5 rounded-full flex items-center justify-center text-xs font-black transition-all duration-300 border ${
                          isCompleted 
                            ? "bg-emerald-500 border-emerald-400 text-white shadow-lg shadow-emerald-500/20" 
                            : isActive 
                            ? "bg-indigo-600 border-indigo-400 text-white animate-pulse shadow-lg shadow-indigo-500/30" 
                            : "bg-slate-900 border-slate-800 text-slate-500"
                        }`}
                      >
                        {isCompleted ? "✓" : idx + 1}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Stepper Details */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Handshake Protocol", desc: "Establishing secure link with NestJS API gateway..." },
                  { label: "Document Assembler", desc: "Uploading virtual file payload to FastAPI extractor..." },
                  { label: "Celery Dispatcher", desc: "Queueing background worker task and receiving Task ID..." },
                  { label: "Gemini LLM NLP Analysis", desc: "Running advanced generative extraction parser..." },
                  { label: "PostgreSQL pgvector Sync", desc: "Saving parsed resume structure & vector indexing..." },
                  { label: "Process Completed", desc: "Successfully loaded and synced candidate profile!" },
                ].map((s, idx) => {
                  const isCompleted = idx < parserStepperStep;
                  const isActive = idx === parserStepperStep;
                  return (
                    <div 
                      key={idx} 
                      className={`p-3 rounded-xl border transition-all flex items-start gap-2.5 ${
                        isCompleted 
                          ? "bg-slate-950/20 border-emerald-500/20 text-slate-300" 
                          : isActive 
                          ? "bg-slate-950/40 border-indigo-500/40 shadow-inner" 
                          : "bg-slate-950/10 border-slate-800/40 opacity-55"
                      }`}
                    >
                      <div className="mt-0.5">
                        {isCompleted ? (
                          <div className="h-4 w-4 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-[10px]">✓</div>
                        ) : isActive ? (
                          <div className="h-4 w-4 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-[10px] animate-spin">⟳</div>
                        ) : (
                          <div className="h-4 w-4 rounded-full bg-slate-800 text-slate-600 flex items-center justify-center font-bold text-[9px]">{idx + 1}</div>
                        )}
                      </div>
                      <div>
                        <div className={`text-xs font-extrabold ${isActive ? "text-indigo-400" : isCompleted ? "text-slate-200" : "text-slate-500"}`}>
                          {s.label}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5 font-medium leading-normal">
                          {s.desc}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Log Terminal Console */}
              <div className="bg-black/80 rounded-xl p-4 border border-slate-700/60 font-mono text-[11px] text-cyan-400 h-44 overflow-y-auto mt-4 space-y-1.5 shadow-inner">
                <div className="text-slate-500 border-b border-slate-800 pb-1 flex items-center justify-between mb-2 select-none">
                  <span className="flex items-center gap-1.5">
                    <Terminal className="h-3 w-3 text-cyan-400" />
                    CELERY WORKER LOG CONSOLE
                  </span>
                  <span className="text-[9px] bg-cyan-950 text-cyan-400 px-1.5 py-0.5 rounded font-black uppercase tracking-wider animate-pulse">
                    LIVE FEED
                  </span>
                </div>
                {parserLogs.map((log, idx) => (
                  <div key={idx} className="flex items-start gap-1">
                    <span className="text-slate-500 select-none">&gt;</span>
                    <span className={log.includes("ERROR") ? "text-red-400" : log.includes("completed") || log.includes("successful") ? "text-emerald-400" : "text-cyan-300"}>
                      {log}
                    </span>
                  </div>
                ))}
                {parserStepperStep < 5 && (
                  <div className="flex items-center gap-1 text-cyan-300">
                    <span className="text-slate-500 select-none">&gt;</span>
                    <span className="animate-pulse">_</span>
                  </div>
                )}
              </div>

            </div>

            {/* Footer */}
            <div className="bg-slate-950 border-t border-slate-800 px-6 py-4 flex items-center justify-between shrink-0 select-none">
              <span className="text-[10px] text-slate-500 font-bold flex items-center gap-1.5">
                {parserStepperStep < 5 ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 text-indigo-400 animate-spin" />
                    Distributed Extraction Pipeline Running...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
                    Extraction Sync Process Completed.
                  </>
                )}
              </span>
              <button
                onClick={() => {
                  setIsParsingStepperOpen(false);
                }}
                disabled={parserStepperStep < 5 && !parserLogs.some(log => log.includes("ERROR"))}
                className={`px-5 py-2 rounded-lg text-xs font-bold transition-all ${
                  parserStepperStep === 5 || parserLogs.some(log => log.includes("ERROR"))
                    ? "bg-slate-800 hover:bg-slate-700 text-white active:scale-95"
                    : "bg-slate-900 text-slate-600 cursor-not-allowed opacity-50"
                }`}
              >
                Close Pipeline Console
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
