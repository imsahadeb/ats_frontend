"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "@/components/navigation";
import {
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  Filter,
  Settings,
  Plus,
  Search,
  MoreHorizontal,
  AlertTriangle,
  Clock,
  Download,
  Trash2,
  Edit,
  Eye,
  CheckSquare,
  Users,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  FolderPlus,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Job } from "../data/mock-jobs";

interface DataTableProps {
  data: Job[];
  selectedColumns: string[];
  allColumns: { id: string; label: string }[];
  onOpenFilters: () => void;
  onOpenColumns: () => void;
  onRefresh: () => void;
  onSaveView: (viewName: string) => void;
  savedViews: string[];
  activeView: string;
  onSelectView: (viewName: string) => void;
}

export default function DataTable({
  data,
  selectedColumns,
  allColumns,
  onOpenFilters,
  onOpenColumns,
  onRefresh,
  onSaveView,
  savedViews,
  activeView,
  onSelectView,
}: DataTableProps) {
  const router = useRouter();
  // Sorting State
  const [sortColumn, setSortColumn] = useState<keyof Job | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Selection State
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);

  // Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFilter, setSearchFilter] = useState("All"); // "All", "jobTitle", "client", "jobCode"

  // Pagination State
  const [pageSize, setPageSize] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);

  // New Save View dialog state
  const [newViewName, setNewViewName] = useState("");
  const [isSavingView, setIsSavingView] = useState(false);

  // Row edit state
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [editFields, setEditFields] = useState<{ [key: string]: string }>({});

  // Context Menu state
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    jobId: string;
  } | null>(null);

  // Handle Sort
  const handleSort = (column: keyof Job) => {
    if (sortColumn === column) {
      if (sortDirection === "asc") {
        setSortDirection("desc");
      } else {
        setSortColumn(null);
      }
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  // Filtered & Sorted Data
  const processedData = useMemo(() => {
    let result = [...data];

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((job) => {
        if (searchFilter === "All") {
          return (
            job.jobTitle.toLowerCase().includes(q) ||
            job.jobCode.toLowerCase().includes(q) ||
            job.client.toLowerCase().includes(q) ||
            job.location.toLowerCase().includes(q)
          );
        } else {
          const val = job[searchFilter as keyof Job];
          return typeof val === "string" && val.toLowerCase().includes(q);
        }
      });
    }

    // Sort
    if (sortColumn) {
      result.sort((a, b) => {
        const valA = a[sortColumn];
        const valB = b[sortColumn];

        if (typeof valA === "number" && typeof valB === "number") {
          return sortDirection === "asc" ? valA - valB : valB - valA;
        }

        const strA = String(valA).toLowerCase();
        const strB = String(valB).toLowerCase();
        if (strA < strB) return sortDirection === "asc" ? -1 : 1;
        if (strA > strB) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, searchQuery, searchFilter, sortColumn, sortDirection]);

  // Paginated Data
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return processedData.slice(startIndex, startIndex + pageSize);
  }, [processedData, currentPage, pageSize]);

  const totalPages = Math.ceil(processedData.length / pageSize);

  // Row Selection logic
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRowIds(paginatedData.map((job) => job.id));
    } else {
      setSelectedRowIds([]);
    }
  };

  const handleSelectRow = (jobId: string, checked: boolean) => {
    if (checked) {
      setSelectedRowIds((prev) => [...prev, jobId]);
    } else {
      setSelectedRowIds((prev) => prev.filter((id) => id !== jobId));
    }
  };

  // Context Menu handler
  const handleContextMenu = (e: React.MouseEvent, jobId: string) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      jobId,
    });
  };

  const closeContextMenu = () => {
    setContextMenu(null);
  };

  // Keyboard Shortcuts (Esc to close drawers/menus)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeContextMenu();
        setIsSavingView(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // CSV Export
  const exportToCSV = () => {
    const headers = selectedColumns.map(
      (colId) => allColumns.find((c) => c.id === colId)?.label || colId
    );
    const rows = processedData.map((job) =>
      selectedColumns.map((colId) => {
        let value = job[colId as keyof Job];
        if (typeof value === "object") {
          return JSON.stringify(value);
        }
        return `"${value}"`;
      })
    );

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `jobs_export_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Inline Edit Submissions
  const startInlineEdit = (job: Job) => {
    setEditingRowId(job.id);
    setEditFields({
      jobTitle: job.jobTitle,
      client: job.client,
      location: job.location,
    });
  };

  const saveInlineEdit = (jobId: string) => {
    // Implement save logic (e.g., updating the mock data list or state)
    const jobIndex = data.findIndex((j) => j.id === jobId);
    if (jobIndex > -1) {
      data[jobIndex] = {
        ...data[jobIndex],
        ...editFields,
      } as Job;
    }
    setEditingRowId(null);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-background overflow-hidden relative" onClick={closeContextMenu}>
      {/* Top Navbar Actions Area */}
      <div className="p-3 border-b flex flex-wrap items-center justify-between gap-3 bg-default-50/50">
        <div className="flex items-center gap-3">
          {/* View Filter dropdown */}
          <div className="flex items-center bg-background border rounded">
            <select
              value={activeView}
              onChange={(e) => onSelectView(e.target.value)}
              className="px-3 py-1.5 text-xs text-default-800 bg-transparent outline-none cursor-pointer border-none font-semibold"
            >
              <option value="All Jobs">All Jobs</option>
              {savedViews.map((view) => (
                <option key={view} value={view}>
                  {view}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Global actions */}
        <div className="flex items-center gap-2">
          {/* Bulk Actions Toolbar */}
          {selectedRowIds.length > 0 && (
            <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 rounded mr-2">
              <span className="text-xs font-semibold text-primary">
                {selectedRowIds.length} Selected
              </span>
              <button
                onClick={exportToCSV}
                className="text-xs text-primary font-semibold flex items-center gap-1 hover:underline ml-2"
              >
                <Download className="h-3 w-3" /> Export Selected
              </button>
              <button
                onClick={() => setSelectedRowIds([])}
                className="text-xs text-default-600 hover:text-default-900 ml-2"
              >
                Clear
              </button>
            </div>
          )}

          <button
            onClick={onRefresh}
            className="p-2 border rounded bg-background hover:bg-default-100 text-default-600 transition-colors"
            title="Refresh Table"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={exportToCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 border rounded bg-background hover:bg-default-100 text-xs font-semibold text-default-700 transition-colors"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>

          <button className="flex items-center gap-1.5 px-3 py-1.5 border rounded bg-background hover:bg-default-100 text-xs font-semibold text-default-700 transition-colors">
            Send Requirement
          </button>

          <button
            onClick={() => router.push("/jobs/new")}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold shadow transition-colors"
          >
            + New
          </button>

          {/* Right side settings icons */}
          <div className="flex items-center border-l pl-2 gap-1">
            <button
              onClick={onOpenFilters}
              className="p-2 hover:bg-default-100 rounded text-default-600 transition-colors"
              title="Filters"
            >
              <Filter className="h-4 w-4" />
            </button>
            <button
              onClick={onOpenColumns}
              className="p-2 hover:bg-default-100 rounded text-default-600 transition-colors"
              title="Columns settings"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Search and Quick Filters bar */}
      <div className="p-3 border-b flex flex-wrap items-center gap-3 bg-background">
        <div className="flex items-center bg-default-50 border rounded w-[320px]">
          <select
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="pl-3 pr-2 py-1.5 text-xs text-default-700 bg-transparent outline-none cursor-pointer border-r"
          >
            <option value="All">Search Any</option>
            <option value="jobCode">Job Code</option>
            <option value="jobTitle">Job Title</option>
            <option value="client">Client</option>
          </select>
          <input
            type="text"
            placeholder="Type search terms..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 px-3 py-1.5 text-xs text-default-800 bg-transparent outline-none placeholder:text-default-400"
          />
          <Search className="h-4 w-4 text-default-400 mr-2.5" />
        </div>
      </div>

      {/* Spreadsheet grid container */}
      <div className="flex-1 overflow-auto relative border-b min-h-0 bg-default-50/20">
        <table className="w-full border-collapse text-left table-fixed">
          {/* Table Header */}
          <thead className="sticky top-0 z-10 bg-default-100 border-b shadow-sm select-none">
            <tr>
              {/* Checkbox Header */}
              <th className="w-12 p-2.5 text-center bg-default-100 border-r border-b">
                <input
                  type="checkbox"
                  checked={
                    paginatedData.length > 0 &&
                    paginatedData.every((job) => selectedRowIds.includes(job.id))
                  }
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="h-3.5 w-3.5 accent-primary cursor-pointer rounded"
                />
              </th>

              {/* Column Headers */}
              {selectedColumns.map((colId) => {
                const col = allColumns.find((c) => c.id === colId);
                const isSorted = sortColumn === colId;
                return (
                  <th
                    key={colId}
                    className="p-2 text-xs font-semibold text-default-700 bg-default-100 border-r border-b hover:bg-default-200 transition-colors cursor-pointer w-48 relative"
                    onClick={() => handleSort(colId as keyof Job)}
                  >
                    <div className="flex items-center justify-between gap-1 pr-4">
                      <span className="truncate">{col?.label || colId}</span>
                      <div className="flex items-center gap-0.5 opacity-60">
                        {isSorted ? (
                          sortDirection === "asc" ? (
                            <ChevronUp className="h-3 w-3 text-primary font-bold" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-primary font-bold" />
                          )
                        ) : (
                          <ChevronsUpDown className="h-3 w-3 text-default-400" />
                        )}
                      </div>
                    </div>
                  </th>
                );
              })}
              <th className="w-14 bg-default-100 border-b"></th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y text-xs">
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={selectedColumns.length + 2}
                  className="h-48 text-center text-default-500 font-medium bg-background"
                >
                  No matching jobs found. Try resetting your search or filters.
                </td>
              </tr>
            ) : (
              paginatedData.map((job, idx) => {
                const isSelected = selectedRowIds.includes(job.id);
                const isEditing = editingRowId === job.id;
                return (
                  <tr
                    key={job.id}
                    onContextMenu={(e) => handleContextMenu(e, job.id)}
                    className={cn(
                      "hover:bg-primary/5 transition-colors cursor-default bg-background",
                      idx % 2 === 1 ? "bg-default-50/40" : "",
                      isSelected ? "bg-primary/10 hover:bg-primary/10" : ""
                    )}
                  >
                    {/* Checkbox */}
                    <td className="p-2 text-center border-r">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => handleSelectRow(job.id, e.target.checked)}
                        className="h-3.5 w-3.5 accent-primary cursor-pointer rounded"
                      />
                    </td>

                    {/* Columns */}
                    {selectedColumns.map((colId) => {
                      return (
                        <td key={colId} className="p-2 border-r truncate font-medium text-default-800">
                          {isEditing && ["jobTitle", "client", "location"].includes(colId) ? (
                            <input
                              type="text"
                              value={editFields[colId]}
                              onChange={(e) =>
                                setEditFields({ ...editFields, [colId]: e.target.value })
                              }
                              className="w-full bg-background border border-primary rounded px-1.5 py-0.5 text-xs focus:ring-1 focus:ring-primary outline-none"
                              onClick={(e) => e.stopPropagation()}
                            />
                          ) : colId === "jobCode" ? (
                            <span className="text-primary font-semibold hover:underline cursor-pointer">
                              {job.jobCode}
                            </span>
                          ) : colId === "jobStatus" ? (
                            <Badge
                              className={cn(
                                "text-[10px] font-semibold px-2 py-0.5 rounded-full border shadow-none",
                                job.jobStatus === "Active"
                                  ? "bg-green-50 text-green-700 border-green-200"
                                  : job.jobStatus === "Closed"
                                  ? "bg-red-50 text-red-700 border-red-200"
                                  : "bg-amber-50 text-amber-700 border-amber-200"
                              )}
                            >
                              {job.jobStatus}
                            </Badge>
                          ) : colId === "jobTitle" ? (
                            <div className="flex items-center gap-1.5">
                              <span className="truncate">{job.jobTitle}</span>
                              {job.agingDays > 30 && (
                                <Badge className="bg-red-50 text-red-700 border border-red-200 text-[9px] scale-90 flex items-center gap-0.5 shadow-none">
                                  <AlertTriangle className="h-2.5 w-2.5" /> SLA Alert
                                </Badge>
                              )}
                            </div>
                          ) : colId === "submissionsCount" ? (
                            <div className="flex items-center gap-2">
                              <span className="bg-default-100 text-default-800 px-1.5 py-0.5 rounded font-semibold text-[10px]">
                                {job.submissionsCount} Sub
                              </span>
                              {/* Simple mini pipeline indicator */}
                              <div className="flex items-center gap-0.5 text-[9px] text-default-500 scale-90">
                                <span className="text-blue-600 font-bold" title="Applied">{job.pipeline.applied}A</span>
                                <span>/</span>
                                <span className="text-amber-600 font-bold" title="Interviewing">{job.pipeline.interviewing}I</span>
                                <span>/</span>
                                <span className="text-green-600 font-bold" title="Offered">{job.pipeline.offered}O</span>
                              </div>
                            </div>
                          ) : (
                            String(job[colId as keyof Job] || "N/A")
                          )}
                        </td>
                      );
                    })}

                    {/* Actions Column */}
                    <td className="p-1 text-center">
                      {isEditing ? (
                        <div className="flex items-center gap-1.5 justify-center">
                          <button
                            onClick={() => saveInlineEdit(job.id)}
                            className="bg-green-600 text-white rounded p-1 hover:bg-green-700 text-[10px] px-2 font-bold"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingRowId(null)}
                            className="bg-default-200 text-default-800 rounded p-1 hover:bg-default-300 text-[10px] px-2"
                          >
                            X
                          </button>
                        </div>
                      ) : (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="p-1 hover:bg-default-200 rounded text-default-500 transition-colors">
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-36">
                            <DropdownMenuItem onClick={() => startInlineEdit(job)}>
                              <Edit className="h-3.5 w-3.5 mr-2" /> Quick Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Users className="h-3.5 w-3.5 mr-2" /> Pipeline
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">
                              <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-3 border-t bg-default-100 flex items-center justify-between select-none shrink-0 text-xs font-semibold text-default-700">
        <div className="flex items-center gap-2">
          <span>
            {Math.min(processedData.length, (currentPage - 1) * pageSize + 1)}-
            {Math.min(processedData.length, currentPage * pageSize)} of{" "}
            {processedData.length} records
          </span>
        </div>

        {/* Page Selector & Arrows */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 border rounded bg-background hover:bg-default-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs">
              Page {currentPage} of {totalPages || 1}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages || totalPages === 0}
              className="p-1.5 border rounded bg-background hover:bg-default-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <span>Show</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-2 py-1 bg-background border rounded text-xs text-default-800 outline-none"
            >
              <option value={10}>10 Per Page</option>
              <option value={25}>25 Per Page</option>
              <option value={50}>50 Per Page</option>
            </select>
          </div>
        </div>
      </div>

      {/* Save View Modal Backdrop/Dialog */}
      {isSavingView && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <div className="bg-card p-4 rounded-lg border w-80 shadow-2xl space-y-4">
            <div>
              <h3 className="text-sm font-bold text-default-800 flex items-center gap-1.5">
                <FolderPlus className="h-4 w-4 text-primary" /> Save Current View
              </h3>
              <p className="text-xs text-default-500 mt-1">
                Enter a name for this custom view config.
              </p>
            </div>
            <input
              type="text"
              placeholder="e.g. Active Java Jobs"
              value={newViewName}
              onChange={(e) => setNewViewName(e.target.value)}
              className="w-full bg-background border rounded px-3 py-1.5 text-xs text-default-800 outline-none focus:border-primary"
            />
            <div className="flex items-center justify-end gap-2 text-xs">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsSavingView(false)}
                className="h-8"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  if (newViewName.trim()) {
                    onSaveView(newViewName);
                    setNewViewName("");
                    setIsSavingView(false);
                  }
                }}
                className="h-8 bg-primary text-white"
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Right-click Context Menu */}
      {contextMenu && (
        <div
          style={{ top: contextMenu.y, left: contextMenu.x }}
          className="fixed z-50 bg-card border rounded shadow-2xl w-40 p-1 flex flex-col divide-y text-xs select-none"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="py-1">
            <button
              onClick={() => {
                const job = data.find((j) => j.id === contextMenu.jobId);
                if (job) startInlineEdit(job);
                closeContextMenu();
              }}
              className="w-full text-left px-3 py-1.5 hover:bg-default-100 rounded text-default-700 flex items-center gap-1.5"
            >
              <Edit className="h-3 w-3 text-default-500" /> Quick Edit
            </button>
            <button
              onClick={closeContextMenu}
              className="w-full text-left px-3 py-1.5 hover:bg-default-100 rounded text-default-700 flex items-center gap-1.5"
            >
              <Eye className="h-3 w-3 text-default-500" /> View Submissions
            </button>
          </div>
          <div className="py-1">
            <button
              onClick={closeContextMenu}
              className="w-full text-left px-3 py-1.5 hover:bg-default-100 rounded text-destructive flex items-center gap-1.5"
            >
              <Trash2 className="h-3 w-3" /> Delete Job
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
