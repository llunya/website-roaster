"use client";

import { Template } from "@/lib/types";

interface TemplateCardProps {
  template: Template;
  onSelect: (template: Template) => void;
}

export function TemplateCard({ template, onSelect }: TemplateCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(template)}
      className="group bg-slate-950/40 p-3 rounded-xl border border-slate-900 text-left transition-all duration-200 hover:border-orange-500/40 hover:bg-slate-900/40 active:scale-[0.98]"
    >
      <span className="font-sans font-semibold text-xs text-slate-200 group-hover:text-amber-400 block transition-colors">
        {template.name}
      </span>
      <span className="font-mono text-[10px] text-slate-500 block mt-1">
        {template.previewText}
      </span>
    </button>
  );
}
