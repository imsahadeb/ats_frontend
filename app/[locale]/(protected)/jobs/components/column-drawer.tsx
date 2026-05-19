"use client";

import React, { useState } from "react";
import { X, Search, GripVertical, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface ColumnDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  allColumns: { id: string; label: string }[];
  selectedColumns: string[];
  onApply: (newSelectedOrder: string[]) => void;
}

// Sortable Item Component
function SortableColumnItem({
  id,
  label,
  onRemove,
}: {
  id: string;
  label: string;
  onRemove: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center justify-between p-2 mb-1.5 bg-background border rounded text-xs select-none",
        isDragging ? "border-primary shadow-md" : "hover:border-default-400"
      )}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-default-400 hover:text-default-700 p-0.5"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
        <span className="font-medium text-default-800">{label}</span>
      </div>
      <button
        onClick={onRemove}
        className="p-0.5 text-default-400 hover:text-destructive transition-colors"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}

export default function ColumnDrawer({
  isOpen,
  onClose,
  allColumns,
  selectedColumns: initialSelected,
  onApply,
}: ColumnDrawerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [tempSelected, setTempSelected] = useState<string[]>(initialSelected);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setTempSelected((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over.id as string);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const toggleColumnSelection = (id: string) => {
    setTempSelected((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      } else {
        // Appends to the end of the order
        return [...prev, id];
      }
    });
  };

  const handleSelectAll = () => {
    if (tempSelected.length === allColumns.length) {
      setTempSelected([]);
    } else {
      setTempSelected(allColumns.map((col) => col.id));
    }
  };

  const handleApply = () => {
    onApply(tempSelected);
    onClose();
  };

  const filteredColumns = allColumns.filter((col) =>
    col.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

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

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="fixed right-0 top-0 h-full w-[460px] bg-card border-l shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="p-4 border-b flex items-center justify-between bg-default-50">
              <div>
                <h2 className="text-base font-semibold text-default-900">
                  Edit Column
                </h2>
                <p className="text-xs text-default-500 font-medium">
                  {tempSelected.length} of {allColumns.length} selected
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-default-200 rounded-full transition-colors text-default-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Content body split: Left selection list, Right sortable order */}
            <div className="flex-1 flex overflow-hidden">
              {/* Left Column Selection List */}
              <div className="w-1/2 border-r flex flex-col bg-default-50/30">
                <div className="p-3 border-b space-y-2 bg-background">
                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-default-400" />
                    <input
                      type="text"
                      placeholder="Search Column"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-default-50 border rounded pl-8 pr-3 py-1.5 text-xs text-default-800 outline-none focus:border-primary transition-all"
                    />
                  </div>

                  {/* Select All */}
                  <button
                    onClick={handleSelectAll}
                    className="text-xs text-primary font-semibold flex items-center gap-1.5 hover:underline text-left"
                  >
                    <Check className={cn("h-3.5 w-3.5", tempSelected.length === allColumns.length ? "opacity-100" : "opacity-50")} />
                    [Select all]
                  </button>
                </div>

                {/* Checklist Selection */}
                <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                  {filteredColumns.map((col) => {
                    const isChecked = tempSelected.includes(col.id);
                    return (
                      <label
                        key={col.id}
                        className="flex items-center gap-2.5 py-1 px-1.5 rounded hover:bg-default-100 cursor-pointer select-none text-xs text-default-700"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleColumnSelection(col.id)}
                          className="h-3.5 w-3.5 text-primary border-default-300 rounded focus:ring-primary/20 accent-primary"
                        />
                        <span>{col.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Right Drag & Drop Reorderable Area */}
              <div className="w-1/2 flex flex-col bg-background">
                <div className="p-3 border-b">
                  <span className="text-xs font-semibold text-default-600 uppercase tracking-wider">
                    Selected Order
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-3">
                  {tempSelected.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-center p-4 border-2 border-dashed rounded">
                      <p className="text-xs text-default-400">
                        No columns selected. Check items on the left to add them here.
                      </p>
                    </div>
                  ) : (
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={handleDragEnd}
                    >
                      <SortableContext
                        items={tempSelected}
                        strategy={verticalListSortingStrategy}
                      >
                        {tempSelected.map((colId) => {
                          const col = allColumns.find((c) => c.id === colId);
                          if (!col) return null;
                          return (
                            <SortableColumnItem
                              key={colId}
                              id={colId}
                              label={col.label}
                              onRemove={() => toggleColumnSelection(colId)}
                            />
                          );
                        })}
                      </SortableContext>
                    </DndContext>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t bg-default-50 flex items-center justify-end gap-2 shrink-0">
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
                className="bg-primary text-primary-foreground hover:bg-primary/95 px-5"
              >
                Apply
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
