"use client";

import React, { useState } from "react";
import { mockApplicants, Applicant } from "./data/mock-applicants";
import DataTable from "./components/data-table";
import FilterDrawer, { SelectedFilters } from "./components/filter-drawer";
import ColumnDrawer from "./components/column-drawer";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Search,
  CheckCircle,
  FileCheck,
  TrendingUp,
  Activity,
  AlertCircle,
  Briefcase
} from "lucide-react";

const ALL_COLUMNS = [
  { id: "applicantId", label: "Applicant ID" },
  { id: "applicantName", label: "Applicant Name" },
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

export default function ApplicantsPage() {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isColumnOpen, setIsColumnOpen] = useState(false);

  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    "applicantId",
    "applicantName",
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

  const [applicantsData, setApplicantsData] = useState<Applicant[]>(mockApplicants);

  const handleApplyFilters = (filters: SelectedFilters) => {
    setCurrentFilters(filters);

    let filtered = [...mockApplicants];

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
      setApplicantsData(mockApplicants);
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
    setApplicantsData([...mockApplicants]);
    setSelectedColumns([
      "applicantId",
      "applicantName",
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
