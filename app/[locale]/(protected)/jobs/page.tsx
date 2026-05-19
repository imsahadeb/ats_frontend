"use client";

import React, { useState } from "react";
import { mockJobs, Job } from "./data/mock-jobs";
import DataTable from "./components/data-table";
import FilterDrawer, { SelectedFilters } from "./components/filter-drawer";
import ColumnDrawer from "./components/column-drawer";
import { Badge } from "@/components/ui/badge";
import {
  Briefcase,
  Users,
  CheckCircle,
  FileCheck,
  TrendingUp,
  Activity,
  AlertCircle,
} from "lucide-react";

// List of all possible columns
const ALL_COLUMNS = [
  { id: "jobCode", label: "Job Code" },
  { id: "jobTitle", label: "Job Title" },
  { id: "businessUnit", label: "Business Unit" },
  { id: "client", label: "Client" },
  { id: "clientJobId", label: "Client Job ID" },
  { id: "location", label: "Location" },
  { id: "states", label: "States" },
  { id: "jobStatus", label: "Job Status" },
  { id: "clientBillRate", label: "Client Bill Rate / Salary" },
  { id: "payRate", label: "Pay Rate / Salary" },
  { id: "recruitmentManager", label: "Recruitment Manager" },
  { id: "primaryRecruiter", label: "Primary Recruiter" },
  { id: "assignedTo", label: "Assigned To" },
  { id: "createdBy", label: "Job Posting Created By" },
  { id: "createdOn", label: "Job Created" },
  { id: "modifiedOn", label: "Job Modified On" },
  { id: "submissionsCount", label: "Submissions & Pipeline" },
];

export default function JobPostingPage() {
  // Drawer States
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isColumnOpen, setIsColumnOpen] = useState(false);

  // Table Configuration States
  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    "jobCode",
    "jobTitle",
    "businessUnit",
    "client",
    "location",
    "states",
    "jobStatus",
    "clientBillRate",
    "payRate",
    "recruitmentManager",
    "primaryRecruiter",
    "submissionsCount",
  ]);

  // Saved Views State
  const [savedViews, setSavedViews] = useState<string[]>([
    "My Open Requirements",
    "Hot IT Jobs",
    "Bench Jobs",
  ]);
  const [activeView, setActiveView] = useState("All Jobs");

  // Filtering States
  const [currentFilters, setCurrentFilters] = useState<SelectedFilters>({
    businessUnit: "All selected",
    predefined: [],
  });

  // Mock In-Memory Job Data
  const [jobsData, setJobsData] = useState<Job[]>(mockJobs);

  const handleApplyFilters = (filters: SelectedFilters) => {
    setCurrentFilters(filters);

    let filtered = [...mockJobs];

    // Business Unit filter
    if (filters.businessUnit !== "All selected") {
      filtered = filtered.filter(
        (job) => job.businessUnit === filters.businessUnit
      );
    }

    // Predefined tags filter
    if (filters.predefined.length > 0) {
      filtered = filtered.filter((job) => {
        return filters.predefined.some((pref) => {
          if (pref === "Active Jobs") return job.jobStatus === "Active";
          if (pref === "Closed Jobs") return job.jobStatus === "Closed";
          if (pref === "My Jobs") return job.primaryRecruiter === "Sahadeb Sen";
          if (pref === "Jobs with submissions") return job.submissionsCount > 0;
          if (pref === "Jobs without submissions") return job.submissionsCount === 0;
          if (pref === "Jobs with Pipeline")
            return (
              job.pipeline.applied > 0 ||
              job.pipeline.interviewing > 0 ||
              job.pipeline.offered > 0
            );
          if (pref === "VMS Jobs") return job.clientJobId !== "N/A";
          return true;
        });
      });
    }

    setJobsData(filtered);
  };

  const handleSaveView = (viewName: string) => {
    setSavedViews((prev) => [...prev, viewName]);
    setActiveView(viewName);
  };

  const handleSelectView = (viewName: string) => {
    setActiveView(viewName);
    if (viewName === "All Jobs") {
      setJobsData(mockJobs);
      setCurrentFilters({ businessUnit: "All selected", predefined: [] });
    } else if (viewName === "My Open Requirements") {
      const myJobs = mockJobs.filter(
        (job) =>
          job.jobStatus === "Active" && job.primaryRecruiter === "Sahadeb Sen"
      );
      setJobsData(myJobs);
    } else if (viewName === "Hot IT Jobs") {
      const hotJobs = mockJobs.filter((job) => job.submissionsCount > 15);
      setJobsData(hotJobs);
    } else if (viewName === "Bench Jobs") {
      const benchJobs = mockJobs.filter((job) =>
        job.jobTitle.toLowerCase().includes("developer")
      );
      setJobsData(benchJobs);
    }
  };

  const handleRefresh = () => {
    setJobsData([...mockJobs]);
    setSelectedColumns([
      "jobCode",
      "jobTitle",
      "businessUnit",
      "client",
      "location",
      "states",
      "jobStatus",
      "clientBillRate",
      "payRate",
      "recruitmentManager",
      "primaryRecruiter",
      "submissionsCount",
    ]);
    setCurrentFilters({ businessUnit: "All selected", predefined: [] });
    setActiveView("All Jobs");
  };

  // Productivity Metrics Calculations
  const stats = React.useMemo(() => {
    const total = jobsData.length;
    const active = jobsData.filter((j) => j.jobStatus === "Active").length;
    const closed = jobsData.filter((j) => j.jobStatus === "Closed").length;
    const totalSubmissions = jobsData.reduce(
      (sum, j) => sum + j.submissionsCount,
      0
    );
    const avgAging = Math.round(
      jobsData.reduce((sum, j) => sum + j.agingDays, 0) / (total || 1)
    );
    const slaAlerts = jobsData.filter((j) => j.agingDays > 30).length;

    return { total, active, closed, totalSubmissions, avgAging, slaAlerts };
  }, [jobsData]);

  return (
    <div className="h-full flex flex-col min-h-0 bg-default-50/20">
      {/* Recruiter Metrics Dashboard Widgets */}
      <div className="grid grid-cols-6 gap-3 p-4 shrink-0 bg-background border-b select-none">
        {/* Metric 1 */}
        <div className="flex items-center gap-3 p-3 bg-blue-50/50 border border-blue-100 rounded-lg">
          <div className="p-2 bg-blue-500 rounded text-white">
            <Briefcase className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-blue-900 uppercase tracking-wider">
              Total Job Requirements
            </div>
            <div className="text-xl font-extrabold text-blue-950 mt-0.5">
              {stats.total}
            </div>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="flex items-center gap-3 p-3 bg-green-50/50 border border-green-100 rounded-lg">
          <div className="p-2 bg-green-500 rounded text-white">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-green-900 uppercase tracking-wider">
              Active Job Postings
            </div>
            <div className="text-xl font-extrabold text-green-950 mt-0.5 flex items-center gap-1.5">
              {stats.active}
              <Badge className="bg-green-100 text-green-800 scale-75 text-[9px] shadow-none">
                Open
              </Badge>
            </div>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="flex items-center gap-3 p-3 bg-amber-50/50 border border-amber-100 rounded-lg">
          <div className="p-2 bg-amber-500 rounded text-white">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-amber-900 uppercase tracking-wider">
              Total Candidate Submissions
            </div>
            <div className="text-xl font-extrabold text-amber-950 mt-0.5">
              {stats.totalSubmissions}
            </div>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="flex items-center gap-3 p-3 bg-purple-50/50 border border-purple-100 rounded-lg">
          <div className="p-2 bg-purple-500 rounded text-white">
            <FileCheck className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-purple-900 uppercase tracking-wider">
              Placements & Offers
            </div>
            <div className="text-xl font-extrabold text-purple-950 mt-0.5 flex items-center gap-1.5">
              14
              <Badge className="bg-purple-100 text-purple-800 scale-75 text-[9px] shadow-none">
                +2 New
              </Badge>
            </div>
          </div>
        </div>

        {/* Metric 5 */}
        <div className="flex items-center gap-3 p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg">
          <div className="p-2 bg-indigo-500 rounded text-white">
            <TrendingUp className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-indigo-900 uppercase tracking-wider">
              Avg Requirements Aging
            </div>
            <div className="text-xl font-extrabold text-indigo-950 mt-0.5">
              {stats.avgAging} Days
            </div>
          </div>
        </div>

        {/* Metric 6 */}
        <div className="flex items-center gap-3 p-3 bg-red-50/50 border border-red-100 rounded-lg">
          <div className="p-2 bg-red-500 rounded text-white">
            <AlertCircle className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-red-900 uppercase tracking-wider">
              SLA Warning Overdue
            </div>
            <div className="text-xl font-extrabold text-red-950 mt-0.5 flex items-center gap-1.5">
              {stats.slaAlerts}
              {stats.slaAlerts > 0 && (
                <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Table Content */}
      <DataTable
        data={jobsData}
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
