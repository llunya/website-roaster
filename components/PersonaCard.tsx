"use client";

import { Persona } from "@/lib/types";

interface PersonaCardProps {
  persona: Persona;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export function PersonaCard({ persona, isSelected, onSelect }: PersonaCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(persona.id)}
      className={`text-left p-3.5 rounded-xl border transition-all duration-200 relative select-none ${
        isSelected
          ? "bg-[#111218] border-slate-700 shadow-md ring-1 ring-amber-500/25"
          : "bg-[#050506]/40 border-slate-900/80 hover:border-slate-800 hover:bg-slate-950/20"
      }`}
      aria-pressed={isSelected}
    >
      <div className="flex gap-2.5 items-start">
        <span className="text-2xl" aria-hidden="true">
          {persona.icon}
        </span>
        <div className="min-w-0">
          <span className="font-sans font-bold text-xs text-slate-100 block">
            {persona.name}
          </span>
          <span className="font-mono text-[9px] text-slate-400 leading-none block">
            {persona.role}
          </span>
        </div>
      </div>
      <p className="font-sans italic text-[11px] text-slate-500 mt-2 leading-relaxed">
        &ldquo;{persona.quote}&rdquo;
      </p>
      {isSelected && (
        <div
          className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-amber-500"
          aria-hidden="true"
        />
      )}
    </button>
  );
}
