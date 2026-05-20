"use client";

import React, { useState, useEffect } from "react";
import { mockApplicants, Applicant } from "./data/mock-applicants";
import DataTable from "./components/data-table";
import FilterDrawer, { SelectedFilters } from "./components/filter-drawer";
import ColumnDrawer from "./components/column-drawer";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Users,
  Search,
  CheckCircle,
  FileCheck,
  TrendingUp,
  Activity,
  AlertCircle,
  Briefcase,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Loader2,
  Wand2,
  RefreshCw,
  X
} from "lucide-react";

const ALL_COLUMNS = [
  { id: "applicantId", label: "Applicant ID" },
  { id: "applicantName", label: "Applicant Name" },
  { id: "score", label: "Match Score 🔮" },
  { id: "email", label: "Email Address" },
  { id: "mobile", label: "Mobile Number" },
  { id: "city", label: "City" },
  { id: "source", label: "Source" },
  { id: "state", label: "State" },
  { id: "status", label: "Applicant Status" },
  { id: "jobTitle", label: "Job Title" },
  { id: "ownership", label: "Ownership" },
  { id: "workAuthorization", label: "Work Authorization" },
  { id: "createdBy", label: "Created By" },
  { id: "createdOn", label: "Created On" },
  { id: "createdDate", label: "Created Date" },
];

const formatDateTime = (dateStr?: string) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const pad = (n: number) => String(n).padStart(2, '0');
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const yy = String(d.getFullYear()).slice(-2);
  const hh = pad(d.getHours());
  const min = pad(d.getMinutes());
  const ss = pad(d.getSeconds());
  return `${mm}/${dd}/${yy} ${hh}:${min}:${ss}`;
};

const formatDate = (dateStr?: string) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const pad = (n: number) => String(n).padStart(2, '0');
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const yy = String(d.getFullYear()).slice(-2);
  return `${mm}/${dd}/${yy}`;
};

export default function ApplicantsPage() {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isColumnOpen, setIsColumnOpen] = useState(false);

  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    "applicantId",
    "applicantName",
    "score",
    "email",
    "mobile",
    "city",
    "source",
    "state",
    "status",
    "jobTitle",
    "ownership",
    "workAuthorization",
    "createdOn",
  ]);

  const [savedViews, setSavedViews] = useState<string[]>([
    "Dice Sourced Profiles",
    "US Citizens Only",
    "H1B Candidates",
  ]);
  const [activeView, setActiveView] = useState("All Profiles");

  const [currentFilters, setCurrentFilters] = useState<SelectedFilters>({
    source: "All selected",
    predefined: [],
  });

  const [applicantsData, setApplicantsData] = useState<Applicant[]>([]);
  
  // Real Search Panel States
  const [isLoading, setIsLoading] = useState(false);
  const [jdQuery, setJdQuery] = useState("");
  const [booleanKeywords, setBooleanKeywords] = useState("");
  const [isAiSearchOpen, setIsAiSearchOpen] = useState(true); // Open by default to showcase AI magic

  const fetchCandidates = async (query = "", keywords = "", isInitialLoad = false) => {
    setIsLoading(true);
    try {
      const url = new URL("/api/candidates/search", window.location.origin);
      if (query) url.searchParams.set("query", query);
      if (keywords) url.searchParams.set("keywords", keywords);
      
      const response = await fetch(url.toString());
      if (!response.ok) {
        throw new Error(`Failed to fetch from search API (Status ${response.status})`);
      }
      
      const data = await response.json();
      const results = data.results || [];
      
      const mapped: Applicant[] = results.map((res: any) => {
        const pJson = res.parsed_json || {};
        const contact = pJson.contact || {};
        
        const fullName = res.candidate_name || "Unknown Candidate";
        const location = res.location || "";
        const locParts = location.split(/,\s*/);
        const city = locParts[0] || "";
        const state = locParts[1] || "";
        
        const rawDate = res.created_at || new Date().toISOString();
        const createdOn = formatDateTime(rawDate);
        const createdDate = formatDate(rawDate);

        return {
          applicantId: `APP-${res.id || Math.floor(Math.random() * 100000)}`,
          applicantName: fullName,
          email: res.email || "",
          mobile: res.phone || (contact.phones && contact.phones[0]) || "N/A",
          city: city || "N/A",
          state: state || "N/A",
          source: res.source || "Direct Upload",
          status: "New lead",
          jobTitle: res.designation || (pJson.experience_detailed && pJson.experience_detailed[0]?.role) || "Software Engineer",
          ownership: "Sahadeb Sen",
          workAuthorization: res.work_authorization || "US Citizen",
          createdBy: "AI Parser",
          createdOn: createdOn,
          createdDate: createdDate,
          starred: false,
          score: res.score !== undefined ? res.score : 100,
        };
      });

      if (mapped.length === 0 && !query && !keywords) {
        // Fallback to high-fidelity mock data if database is clean and empty
        setApplicantsData(mockApplicants);
        if (!isInitialLoad) {
          toast.info("Database is empty. Loaded high-fidelity mock profiles.");
        }
      } else {
        setApplicantsData(mapped);
        if (query || keywords) {
          toast.success(`AI Search found ${mapped.length} matching candidate profiles.`);
        }
      }
    } catch (error: any) {
      console.error("[BOARD SEARCH] Candidates fetch failed:", error);
      toast.error(error.message || "Failed to query FastAPI Search engine. Loaded mock records.");
      setApplicantsData(mockApplicants);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchCandidates("", "", true);
  }, []);

  const handleApplyFilters = (filters: SelectedFilters) => {
    setCurrentFilters(filters);
    let filtered = [...applicantsData];

    if (filters.source !== "All selected") {
      filtered = filtered.filter((a) => a.source === filters.source);
    }

    if (filters.predefined.length > 0) {
      filtered = filtered.filter((a) => {
        return filters.predefined.some((pref) => {
          if (pref === "New leads") return a.status === "New lead";
          if (pref === "Interviewing") return a.status === "Interviewing";
          if (pref === "Submitted to Client") return a.status === "Submitted";
          if (pref === "H1B Candidates") return a.workAuthorization.toLowerCase().includes("h1");
          if (pref === "US Citizens") return a.workAuthorization.toLowerCase().includes("citizen");
          if (pref === "Dice Sourced") return a.source === "Dice";
          if (pref === "LinkedIn Sourced") return a.source === "LinkedIn";
          return true;
        });
      });
    }

    setApplicantsData(filtered);
  };

  const handleSaveView = (viewName: string) => {
    setSavedViews((prev) => [...prev, viewName]);
    setActiveView(viewName);
  };

  const handleSelectView = (viewName: string) => {
    setActiveView(viewName);
    if (viewName === "All Profiles") {
      fetchCandidates("", "", false);
      setCurrentFilters({ source: "All selected", predefined: [] });
    } else if (viewName === "Dice Sourced Profiles") {
      setApplicantsData(mockApplicants.filter((a) => a.source === "Dice"));
    } else if (viewName === "US Citizens Only") {
      setApplicantsData(mockApplicants.filter((a) => a.workAuthorization.toLowerCase().includes("citizen")));
    } else if (viewName === "H1B Candidates") {
      setApplicantsData(mockApplicants.filter((a) => a.workAuthorization.toLowerCase().includes("h1")));
    }
  };

  const handleRefresh = () => {
    setJdQuery("");
    setBooleanKeywords("");
    fetchCandidates("", "", false);
    setSelectedColumns([
      "applicantId",
      "applicantName",
      "score",
      "email",
      "mobile",
      "city",
      "source",
      "state",
      "status",
      "jobTitle",
      "ownership",
      "workAuthorization",
      "createdOn",
    ]);
    setCurrentFilters({ source: "All selected", predefined: [] });
    setActiveView("All Profiles");
  };

  const handleAiSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCandidates(jdQuery, booleanKeywords, false);
  };

  const handleClearAiSearch = () => {
    setJdQuery("");
    setBooleanKeywords("");
    fetchCandidates("", "", false);
  };

  // Recruiter Productivity Metrics calculations
  const stats = React.useMemo(() => {
    const total = applicantsData.length;
    const activeLeads = applicantsData.filter((a) => a.status === "New lead").length;
    const h1bCount = applicantsData.filter((a) => a.workAuthorization.toLowerCase().includes("h1")).length;
    const usCitizenCount = applicantsData.filter((a) => a.workAuthorization.toLowerCase().includes("citizen")).length;
    const diceCount = applicantsData.filter((a) => a.source === "Dice").length;
    const monsterCount = applicantsData.filter((a) => a.source === "Monster").length;

    return { total, activeLeads, h1bCount, usCitizenCount, diceCount, monsterCount };
  }, [applicantsData]);

  return (
    <div className="h-full flex flex-col min-h-0 bg-default-50/20">
      {/* Recruiter Metrics Dashboard Widgets */}
      <div className="grid grid-cols-6 gap-3 p-4 shrink-0 bg-background border-b select-none">
        {/* Metric 1 */}
        <div className="flex items-center gap-3 p-3 bg-blue-50/50 border border-blue-100 rounded">
          <div className="p-2 bg-blue-500 rounded text-white">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-blue-900 uppercase tracking-wider">
              Total Applicants
            </div>
            <div className="text-xl font-extrabold text-blue-950 mt-0.5">
              {stats.total}
            </div>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="flex items-center gap-3 p-3 bg-green-50/50 border border-green-100 rounded">
          <div className="p-2 bg-green-500 rounded text-white">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-green-900 uppercase tracking-wider">
              New Leads (Uncontacted)
            </div>
            <div className="text-xl font-extrabold text-green-950 mt-0.5 flex items-center gap-1.5">
              {stats.activeLeads}
              <Badge className="bg-green-100 text-green-800 scale-75 text-[9px] shadow-none">
                Active
              </Badge>
            </div>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="flex items-center gap-3 p-3 bg-amber-50/50 border border-amber-100 rounded">
          <div className="p-2 bg-amber-500 rounded text-white">
            <Briefcase className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-amber-900 uppercase tracking-wider">
              H1B Candidates
            </div>
            <div className="text-xl font-extrabold text-amber-950 mt-0.5">
              {stats.h1bCount}
            </div>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="flex items-center gap-3 p-3 bg-purple-50/50 border border-purple-100 rounded">
          <div className="p-2 bg-purple-500 rounded text-white">
            <FileCheck className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-purple-900 uppercase tracking-wider">
              US Citizens
            </div>
            <div className="text-xl font-extrabold text-purple-950 mt-0.5">
              {stats.usCitizenCount}
            </div>
          </div>
        </div>

        {/* Metric 5 */}
        <div className="flex items-center gap-3 p-3 bg-indigo-50/50 border border-indigo-100 rounded">
          <div className="p-2 bg-indigo-500 rounded text-white">
            <TrendingUp className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-indigo-900 uppercase tracking-wider">
              Dice Sourced
            </div>
            <div className="text-xl font-extrabold text-indigo-950 mt-0.5">
              {stats.diceCount}
            </div>
          </div>
        </div>

        {/* Metric 6 */}
        <div className="flex items-center gap-3 p-3 bg-red-50/50 border border-red-100 rounded">
          <div className="p-2 bg-red-500 rounded text-white">
            <AlertCircle className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-red-900 uppercase tracking-wider">
              Monster Sourced
            </div>
            <div className="text-xl font-extrabold text-red-950 mt-0.5">
              {stats.monsterCount}
            </div>
          </div>
        </div>
      </div>

      {/* 🔮 COLLAPSIBLE AI SEMANTIC TALENT MATCHING PANEL */}
      <div className="px-4 pt-4 shrink-0">
        <div className="bg-background border rounded-xl shadow-sm overflow-hidden select-none">
          <div 
            onClick={() => setIsAiSearchOpen(!isAiSearchOpen)}
            className="bg-default-50 border-b px-4 py-2.5 flex items-center justify-between cursor-pointer hover:bg-default-100/50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary animate-pulse" />
              <span className="text-xs font-extrabold text-default-850 uppercase tracking-wider flex items-center gap-1.5">
                AI Semantic Talent Matcher (Hybrid Vector Search)
                <Badge className="bg-primary/10 text-primary border-none text-[8.5px] scale-90 font-extrabold px-1.5 py-0">
                  FastAPI + pgvector
                </Badge>
              </span>
            </div>
            <div className="flex items-center gap-2">
              {isLoading && (
                <div className="flex items-center gap-1 text-[10px] font-bold text-primary mr-2">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Ranking Resumes...
                </div>
              )}
              {isAiSearchOpen ? (
                <ChevronUp className="h-4 w-4 text-default-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-default-500" />
              )}
            </div>
          </div>

          {isAiSearchOpen && (
            <form onSubmit={handleAiSearch} className="p-4 space-y-3.5 bg-background">
              <div className="grid grid-cols-2 gap-4">
                {/* JD Semantic Query input */}
                <div className="space-y-1">
                  <label className="text-[11px] font-extrabold text-default-700 block uppercase tracking-wide">
                    Job Description (Semantic Vector Search)
                  </label>
                  <textarea
                    value={jdQuery}
                    onChange={(e) => setJdQuery(e.target.value)}
                    placeholder="Paste role specifications, duties, or full job descriptions here to query candidates semantically by match compatibility..."
                    className="w-full h-24 bg-default-50/50 border rounded-lg p-2.5 text-xs outline-none focus:border-primary focus:bg-background transition-all resize-none placeholder:text-default-400 font-medium"
                  />
                </div>

                {/* Boolean Keywords filter */}
                <div className="space-y-1 flex flex-col">
                  <label className="text-[11px] font-extrabold text-default-700 block uppercase tracking-wide">
                    Mandatory Skills & Boolean Keywords
                  </label>
                  <textarea
                    value={booleanKeywords}
                    onChange={(e) => setBooleanKeywords(e.target.value)}
                    placeholder="Enter skills or criteria that candidates must possess, separated by commas (e.g. React, Docker, Python, AWS, H1B)..."
                    className="w-full h-24 bg-default-50/50 border rounded-lg p-2.5 text-xs outline-none focus:border-primary focus:bg-background transition-all resize-none placeholder:text-default-400 font-medium"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between border-t pt-3 mt-1">
                <span className="text-[10px] text-default-400 font-bold flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Retrieves and ranks matches from pgvector using OpenAI/Gemini embeddings.
                </span>
                
                <div className="flex items-center gap-2">
                  {(jdQuery || booleanKeywords) && (
                    <button
                      type="button"
                      onClick={handleClearAiSearch}
                      className="px-4 py-1.5 border rounded-lg hover:bg-default-50 text-xs font-bold text-default-600 transition-colors h-8.5"
                    >
                      Clear Search
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={isLoading || (!jdQuery.trim() && !booleanKeywords.trim())}
                    className="flex items-center gap-1.5 px-5 py-1.5 rounded-lg bg-primary hover:bg-primary/95 text-white text-xs font-extrabold shadow disabled:opacity-40 disabled:hover:bg-primary transition-all h-8.5"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Analyzing Vector Space...
                      </>
                    ) : (
                      <>
                        <Wand2 className="h-3.5 w-3.5" />
                        Match & Rank Candidates
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Main Table Content */}
      <DataTable
        data={applicantsData}
        selectedColumns={selectedColumns}
        allColumns={ALL_COLUMNS}
        onOpenFilters={() => setIsFilterOpen(true)}
        onOpenColumns={() => setIsColumnOpen(true)}
        onRefresh={handleRefresh}
        onSaveView={handleSaveView}
        savedViews={savedViews}
        activeView={activeView}
        onSelectView={handleSelectView}
      />

      {/* Slide-over Filter Panel */}
      <FilterDrawer
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        onApply={handleApplyFilters}
        currentFilters={currentFilters}
      />

      {/* Slide-over Column Configuration Panel */}
      <ColumnDrawer
        isOpen={isColumnOpen}
        onClose={() => setIsColumnOpen(false)}
        allColumns={ALL_COLUMNS}
        selectedColumns={selectedColumns}
        onApply={(newCols) => setSelectedColumns(newCols)}
      />
    </div>
  );
}
