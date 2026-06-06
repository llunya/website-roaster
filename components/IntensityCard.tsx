"use client";

import { Intensity } from "@/lib/types";

interface IntensityCardProps {
  intensity: Intensity;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export function IntensityCard({ intensity, isSelected, onSelect }: IntensityCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(intensity.id)}
      className={`w-full text-left p-3 rounded-xl border flex items-center gap-3 transition-all duration-200 ${
        isSelected
          ? "bg-[#13100e] border-orange-500/30"
          : "bg-[#050506]/30 border-slate-900/80 hover:border-slate-800"
      }`}
      aria-pressed={isSelected}
    >
      <span className="text-xl shrink-0" aria-hidden="true">
        {intensity.icon}
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-sans font-bold text-xs text-slate-200">
            {intensity.name}
          </span>
        </div>
        <p className="font-sans text-[11px] text-slate-500 tracking-tight mt-0.5">
          {intensity.desc}
        </p>
      </div>
      {isSelected && (
        <span
          className="w-2.5 h-2.5 rounded-full bg-orange-500 shrink-0"
          aria-hidden="true"
        />
      )}
    </button>
  );
}
