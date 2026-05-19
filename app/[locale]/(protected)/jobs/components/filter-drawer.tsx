"use client";

import React, { useState } from "react";
import { X, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: SelectedFilters) => void;
  currentFilters: SelectedFilters;
}

export interface SelectedFilters {
  businessUnit: string;
  predefined: string[];
}

const PREDEFINED_FILTERS = [
  "Active Jobs",
  "My Jobs",
  "Closed Jobs",
  "Shared Jobs",
  "Jobs with submissions",
  "Jobs without submissions",
  "Jobs with Client Submissions",
  "Jobs without Recruiters Assigned",
  "Jobs with Pipeline",
  "Bench Jobs",
  "Referral Jobs",
  "VMS Jobs",
];

export default function FilterDrawer({
  isOpen,
  onClose,
  onApply,
  currentFilters,
}: FilterDrawerProps) {
  const [businessUnit, setBusinessUnit] = useState(
    currentFilters.businessUnit || "All selected"
  );
  const [selectedPredefined, setSelectedPredefined] = useState<string[]>(
    currentFilters.predefined || []
  );

  const togglePredefined = (filter: string) => {
    setSelectedPredefined((prev) =>
      prev.includes(filter)
        ? prev.filter((item) => item !== filter)
        : [...prev, filter]
    );
  };

  const handleApply = () => {
    onApply({
      businessUnit,
      predefined: selectedPredefined,
    });
    onClose();
  };

  const handleReset = () => {
    setBusinessUnit("All selected");
    setSelectedPredefined([]);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-50 cursor-pointer"
          />

          {/* Drawer Container */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="fixed right-0 top-0 h-full w-[400px] bg-card border-l shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="p-4 border-b flex items-center justify-between bg-default-50">
              <h2 className="text-base font-semibold text-default-900">
                Edit Filters
              </h2>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-default-200 rounded-full transition-colors text-default-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {/* Business Unit Select */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-default-600 uppercase tracking-wider">
                  BUSINESS UNIT
                </label>
                <select
                  value={businessUnit}
                  onChange={(e) => setBusinessUnit(e.target.value)}
                  className="w-full bg-background border rounded px-3 py-2 text-sm text-default-800 outline-none focus:border-primary transition-colors"
                >
                  <option value="All selected">All selected</option>
                  <option value="enfysync Inc">enfysync Inc</option>
                  <option value="US Staffing">US Staffing</option>
                  <option value="RPO Division">RPO Division</option>
                </select>
              </div>

              {/* Predefined Filters Tag Grid */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-default-600 uppercase tracking-wider">
                  Pre-Defined Filters
                </label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {PREDEFINED_FILTERS.map((filter) => {
                    const isSelected = selectedPredefined.includes(filter);
                    return (
                      <button
                        key={filter}
                        onClick={() => togglePredefined(filter)}
                        className={cn(
                          "px-3 py-1.5 rounded-full border text-xs font-medium transition-all flex items-center gap-1.5",
                          isSelected
                            ? "bg-primary/10 border-primary text-primary"
                            : "bg-default-50 border-default-200 text-default-700 hover:border-default-400"
                        )}
                      >
                        <span
                          className={cn(
                            "h-2 w-2 rounded-full",
                            isSelected ? "bg-primary animate-pulse" : "bg-default-300"
                          )}
                        />
                        {filter}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Add Custom Filter Button */}
              <div className="pt-2">
                <button className="text-xs text-primary font-semibold flex items-center gap-1 hover:underline">
                  <Plus className="h-3 w-3" /> Add Filter
                </button>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="p-4 border-t bg-default-50 flex items-center justify-between gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="w-1/2 text-default-700 border-default-300"
              >
                Reset All
              </Button>
              <div className="flex gap-2 w-1/2 justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="text-default-600"
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleApply}
                  className="bg-primary text-primary-foreground hover:bg-primary/95"
                >
                  Apply
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
