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
  Download,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Star,
  Clipboard,
  Check,
  Briefcase,
  UserCheck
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
import { Applicant } from "../data/mock-applicants";
import { toast } from "sonner";

interface DataTableProps {
  data: Applicant[];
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

  // Sorting
  const [sortColumn, setSortColumn] = useState<keyof Applicant | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Selection
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);
  const [starredIds, setStarredIds] = useState<string[]>(
    data.filter((a: Applicant) => a.starred).map((a: Applicant) => a.applicantId)
  );

  // Search
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFilter, setSearchFilter] = useState("All"); // "All", "applicantName", "email", "applicantId"

  // Pagination
  const [pageSize, setPageSize] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);

  // Saved views modal
  const [newViewName, setNewViewName] = useState("");
  const [isSavingView, setIsSavingView] = useState(false);

  // Sorting handler
  const handleSort = (column: keyof Applicant) => {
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

  // Filter and sort processed data
  const processedData = useMemo(() => {
    let result = [...data];

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((applicant: Applicant) => {
        if (searchFilter === "All") {
          return (
            applicant.applicantName.toLowerCase().includes(q) ||
            applicant.applicantId.toLowerCase().includes(q) ||
            applicant.email.toLowerCase().includes(q) ||
            applicant.city.toLowerCase().includes(q) ||
            applicant.jobTitle.toLowerCase().includes(q)
          );
        } else {
          const filterKey = searchFilter as keyof Applicant;
          const val = applicant[filterKey];
          return typeof val === "string" && val.toLowerCase().includes(q);
        }
      });
    }

    // Sort
    if (sortColumn) {
      const activeSortCol = sortColumn;
      result.sort((a: Applicant, b: Applicant) => {
        const valA = a[activeSortCol];
        const valB = b[activeSortCol];

        const strA = String(valA).toLowerCase();
        const strB = String(valB).toLowerCase();
        if (strA < strB) return sortDirection === "asc" ? -1 : 1;
        if (strA > strB) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, searchQuery, searchFilter, sortColumn, sortDirection]);

  // Paginated data
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return processedData.slice(startIndex, startIndex + pageSize);
  }, [processedData, currentPage, pageSize]);

  const totalPages = Math.ceil(processedData.length / pageSize);

  // Selection toggle
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRowIds(paginatedData.map((a: Applicant) => a.applicantId));
    } else {
      setSelectedRowIds([]);
    }
  };

  const handleSelectRow = (applicantId: string, checked: boolean) => {
    if (checked) {
      setSelectedRowIds((prev: string[]) => [...prev, applicantId]);
    } else {
      setSelectedRowIds((prev: string[]) => prev.filter((id: string) => id !== applicantId));
    }
  };

  const toggleStar = (applicantId: string) => {
    setStarredIds((prev: string[]) =>
      prev.includes(applicantId)
        ? prev.filter((id: string) => id !== applicantId)
        : [...prev, applicantId]
    );
  };

  const handleCopyToClipboard = (type: "emails" | "phones") => {
    const list = processedData
      .filter((a: Applicant) => (selectedRowIds.length === 0 || selectedRowIds.includes(a.applicantId)))
      .map((a: Applicant) => (type === "emails" ? a.email : a.mobile))
      .filter(Boolean);

    if (list.length === 0) {
      toast.error("No items selected to copy");
      return;
    }

    navigator.clipboard.writeText(list.join(", "));
    toast.success(`Copied ${list.length} ${type} to clipboard`);
  };

  const exportToCSV = () => {
    const headers = selectedColumns.map(
      (colId) => allColumns.find((c) => c.id === colId)?.label || colId
    );
    const rows = processedData.map((applicant: Applicant) =>
      selectedColumns.map((colId) => {
        const value = applicant[colId as keyof Applicant] || "";
        return `"${value}"`;
      })
    );

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e: string[]) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `applicants_export_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-background overflow-hidden relative">
      {/* Top Navbar Actions Area */}
      <div className="p-3 border-b flex flex-wrap items-center justify-between gap-3 bg-default-50/50">
        <div className="flex items-center gap-3">
          {/* View Filter dropdown */}
          <div className="flex items-center bg-background border rounded">
            <select
              value={activeView}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onSelectView(e.target.value)}
              className="px-3 py-1.5 text-xs text-default-800 bg-transparent outline-none cursor-pointer border-none font-semibold"
            >
              <option value="All Profiles">All Profiles</option>
              {savedViews.map((view: string) => (
                <option key={view} value={view}>
                  {view}
                </option>
              ))}
            </select>
          </div>

          {/* Add View */}
          <button
            onClick={() => setIsSavingView(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 border rounded bg-background hover:bg-default-100 text-xs font-semibold text-default-700 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" /> Add View
          </button>
        </div>

        {/* Global actions */}
        <div className="flex items-center gap-2">
          {selectedRowIds.length > 0 && (
            <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 rounded mr-2">
              <span className="text-xs font-semibold text-primary">
                {selectedRowIds.length} Selected
              </span>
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

          {/* Clipboard dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs font-semibold text-default-700 border flex items-center gap-1.5 bg-background"
              >
                <Clipboard className="h-3.5 w-3.5" /> Clipboard
                <ChevronDown className="h-3 w-3 opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="text-xs">
              <DropdownMenuItem onClick={() => handleCopyToClipboard("emails")}>
                Copy Selected Emails
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleCopyToClipboard("phones")}>
                Copy Selected Phone Numbers
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            onClick={() => router.push("/applicants/new")}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold shadow transition-colors"
          >
            <Plus className="h-3.5 w-3.5" /> New
          </button>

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
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSearchFilter(e.target.value)}
            className="pl-3 pr-2 py-1.5 text-xs text-default-700 bg-transparent outline-none cursor-pointer border-r"
          >
            <option value="All">Search Any</option>
            <option value="applicantName">Applicant Name</option>
            <option value="applicantId">Applicant ID</option>
            <option value="email">Email Address</option>
            <option value="jobTitle">Job Title</option>
          </select>
          <input
            type="text"
            placeholder="Type search terms..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            className="flex-1 px-3 py-1.5 text-xs text-default-800 bg-transparent outline-none placeholder:text-default-400"
          />
          <Search className="h-4 w-4 text-default-400 mr-2.5" />
        </div>
      </div>

      {/* Save Custom Recruiter Views Dialog overlay */}
      {isSavingView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-card border rounded shadow-lg p-5 w-80 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-default-900">Save Custom View</h3>
              <p className="text-xs text-default-500">Save the current filter configuration as a new recruiter view.</p>
            </div>
            <input
              type="text"
              placeholder="View Name (e.g., Active H1B Candidates)"
              value={newViewName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewViewName(e.target.value)}
              className="w-full bg-background border rounded px-3 py-2 text-xs outline-none focus:border-primary"
            />
            <div className="flex justify-end gap-2 text-xs">
              <Button variant="ghost" size="sm" onClick={() => setIsSavingView(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                className="bg-primary text-white"
                onClick={() => {
                  if (newViewName.trim()) {
                    onSaveView(newViewName.trim());
                    setNewViewName("");
                    setIsSavingView(false);
                    toast.success("Recruiter view saved successfully");
                  }
                }}
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Recruiter Spreadsheet table container */}
      <div className="flex-1 overflow-auto relative border-b min-h-0 bg-default-50/20">
        <table className="w-full border-collapse text-left table-fixed">
          <thead className="sticky top-0 z-10 bg-default-100 border-b shadow-sm select-none">
            <tr>
              {/* Checkbox */}
              <th className="w-12 p-2.5 text-center bg-default-100 border-r border-b">
                <input
                  type="checkbox"
                  checked={
                    paginatedData.length > 0 &&
                    paginatedData.every((a: Applicant) => selectedRowIds.includes(a.applicantId))
                  }
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleSelectAll(e.target.checked)}
                  className="h-3.5 w-3.5 accent-primary cursor-pointer rounded"
                />
              </th>

              {/* Star */}
              <th className="w-10 p-2.5 text-center bg-default-100 border-r border-b">
                <Star className="h-3.5 w-3.5 text-default-400 fill-transparent" />
              </th>

              {/* Dynamically configured columns */}
              {selectedColumns.map((colId: string) => {
                const col = allColumns.find((c) => c.id === colId);
                const isSorted = sortColumn === colId;
                return (
                  <th
                    key={colId}
                    className="p-2 text-xs font-semibold text-default-700 bg-default-100 border-r border-b hover:bg-default-200 transition-colors cursor-pointer w-48 relative"
                    onClick={() => handleSort(colId as keyof Applicant)}
                  >
                    <div className="flex items-center justify-between gap-1 pr-4">
                      <span className="truncate">{col?.label || colId}</span>
                      <div className="flex items-center gap-0.5 opacity-60">
                        {isSorted ? (
                          sortDirection === "asc" ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : (
                            <ChevronDown className="h-3 w-3" />
                          )
                        ) : (
                          <ChevronsUpDown className="h-3 w-3 opacity-30" />
                        )}
                      </div>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={selectedColumns.length + 2}
                  className="text-center p-8 text-xs text-default-400 bg-background"
                >
                  No applicant profiles found matching your search.
                </td>
              </tr>
            ) : (
              paginatedData.map((applicant: Applicant, index: number) => {
                const isSelected = selectedRowIds.includes(applicant.applicantId);
                const isStarred = starredIds.includes(applicant.applicantId);
                return (
                  <tr
                    key={applicant.applicantId}
                    className={cn(
                      "hover:bg-default-50 border-b transition-colors select-none text-xs text-default-800",
                      index % 2 === 1 ? "bg-default-50/30" : "bg-background",
                      isSelected && "bg-primary/5 hover:bg-primary/5 border-l-2 border-l-primary"
                    )}
                  >
                    {/* Checkbox */}
                    <td className="p-2.5 text-center border-r">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleSelectRow(applicant.applicantId, e.target.checked)}
                        className="h-3.5 w-3.5 accent-primary cursor-pointer rounded"
                      />
                    </td>

                    {/* Star */}
                    <td className="p-2.5 text-center border-r">
                      <button
                        type="button"
                        onClick={() => toggleStar(applicant.applicantId)}
                        className="hover:scale-110 transition-transform"
                      >
                        <Star
                          className={cn(
                            "h-3.5 w-3.5",
                            isStarred
                              ? "text-yellow-500 fill-yellow-500"
                              : "text-default-300 hover:text-default-400 fill-transparent"
                          )}
                        />
                      </button>
                    </td>

                    {/* Columns content */}
                    {selectedColumns.map((colId: string) => {
                      const value = applicant[colId as keyof Applicant];

                      if (colId === "applicantId") {
                        return (
                          <td key={colId} className="p-2 border-r font-mono text-[11px] text-default-500">
                            {String(value || "")}
                          </td>
                        );
                      }

                      if (colId === "applicantName") {
                        const scoreVal = applicant.score;
                        return (
                          <td key={colId} className="p-2 border-r font-bold text-primary hover:underline cursor-pointer flex items-center justify-between gap-1.5 min-w-[200px]">
                            <span className="truncate">{String(value || "")}</span>
                            {scoreVal !== undefined && scoreVal < 100 && (
                              <Badge className="bg-emerald-500/10 text-emerald-600 border-none font-extrabold text-[9px] shrink-0 h-4.5" color="default">
                                {scoreVal}% Match
                              </Badge>
                            )}
                          </td>
                        );
                      }

                      if (colId === "score") {
                        const scoreVal = value !== undefined ? Number(value) : 100;
                        return (
                          <td key={colId} className="p-2 border-r truncate font-bold text-emerald-600">
                            {scoreVal === 100 ? "N/A" : `${scoreVal}%`}
                          </td>
                        );
                      }

                      if (colId === "status") {
                        const statusColors: { [key: string]: string } = {
                          "New lead": "bg-blue-50 border-blue-200 text-blue-800",
                          "Submitted": "bg-yellow-50 border-yellow-200 text-yellow-800",
                          "Interviewing": "bg-purple-50 border-purple-200 text-purple-800",
                          "Offered": "bg-teal-50 border-teal-200 text-teal-800",
                          "Placed": "bg-green-50 border-green-200 text-green-800",
                          "Rejected": "bg-red-50 border-red-200 text-red-800",
                        };
                        const colorClass = statusColors[String(value)] || "bg-default-50 border-default-200 text-default-800";
                        return (
                          <td key={colId} className="p-2 border-r">
                            <span className={cn("px-1.5 py-0.5 rounded-full border text-[10px] font-bold", colorClass)}>
                              {value}
                            </span>
                          </td>
                        );
                      }

                      if (colId === "email") {
                        return (
                          <td key={colId} className="p-2 border-r text-default-600 truncate hover:text-primary cursor-pointer select-all">
                            {value}
                          </td>
                        );
                      }

                      return (
                        <td key={colId} className="p-2 border-r truncate">
                          {String(value || "")}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-3 border-t bg-default-50 flex items-center justify-between gap-3 select-none">
        <div className="text-xs text-default-600">
          Showing <span className="font-bold">{(currentPage - 1) * pageSize + 1}</span> to{" "}
          <span className="font-bold">
            {Math.min(currentPage * pageSize, processedData.length)}
          </span>{" "}
          of <span className="font-bold">{processedData.length}</span> profiles
        </div>

        <div className="flex items-center gap-4">
          {/* Page size selector */}
          <div className="flex items-center gap-1.5 text-xs text-default-600">
            <span>Show</span>
            <select
              value={pageSize}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-background border rounded px-1.5 py-1 outline-none text-xs"
            >
              <option value={10}>10 per page</option>
              <option value={25}>25 per page</option>
              <option value={50}>50 per page</option>
              <option value={100}>100 per page</option>
            </select>
          </div>

          {/* Nav Controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((c) => Math.max(c - 1, 1))}
              disabled={currentPage === 1}
              className="p-1 border rounded bg-background hover:bg-default-100 disabled:opacity-40 disabled:hover:bg-background text-default-600 transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="text-xs text-default-700 px-1 font-semibold">
              Page {currentPage} of {totalPages || 1}
            </span>
            <button
              onClick={() => setCurrentPage((c) => Math.min(c + 1, totalPages))}
              disabled={currentPage === totalPages || totalPages === 0}
              className="p-1 border rounded bg-background hover:bg-default-100 disabled:opacity-40 disabled:hover:bg-background text-default-600 transition-colors"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
