"use client";

import { Trash2 } from "lucide-react";
import { RoastResult, Persona } from "@/lib/types";

interface HistoryItemProps {
  item: RoastResult;
  persona: Persona;
  isSelected: boolean;
  onSelect: (item: RoastResult) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
}

export function HistoryItem({
  item,
  persona,
  isSelected,
  onSelect,
  onDelete,
}: HistoryItemProps) {
  const scoreColor =
    item.overallScore >= 65
      ? "text-emerald-400"
      : item.overallScore >= 40
      ? "text-amber-400"
      : "text-red-400";

  return (
    <div
      onClick={() => onSelect(item)}
      className={`group p-3 rounded-xl border text-left cursor-pointer transition-all duration-200 flex items-center justify-between ${
        isSelected
          ? "bg-orange-500/5 border-orange-500/20"
          : "bg-[#050506]/40 border-slate-900/80 hover:bg-slate-950/20 hover:border-slate-800"
      }`}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(item);
        }
      }}
      aria-pressed={isSelected}
    >
      <div className="min-w-0 flex items-center gap-2.5">
        <span className="text-lg shrink-0" aria-hidden="true">
          {persona.icon}
        </span>
        <div className="min-w-0">
          <span className="font-sans font-bold text-xs text-slate-300 block truncate group-hover:text-amber-400 transition-colors">
            {item.url}
          </span>
          <span className="font-mono text-[9px] text-slate-500 block">
            {item.timestamp}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right shrink-0">
          <span className={`font-mono font-bold text-xs ${scoreColor}`}>
            {item.overallScore}/100
          </span>
          <span className="block text-[8px] tracking-tight uppercase text-slate-600">
            Score
          </span>
        </div>
        <button
          type="button"
          onClick={(e) => onDelete(item.id, e)}
          className="text-slate-600 hover:text-red-400 p-1.5 hover:bg-slate-950/60 rounded-lg transition-colors"
          aria-label="Delete history item"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
