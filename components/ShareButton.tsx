"use client";

import { useState } from "react";
import { Share2, Copy, Check, Download, Twitter, Link } from "lucide-react";
import { RoastResult } from "@/lib/types";

interface ShareButtonProps {
  result: RoastResult;
}

export function ShareButton({ result }: ShareButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareText = `🔥 Website Roaster just roasted my design!\n\n"${result.wittyOneLiner}"\n\nScore: ${result.overallScore}/100\nPersona: ${result.persona}\n\nTry it yourself!`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const shareToTwitter = () => {
    const encodedText = encodeURIComponent(shareText);
    window.open(`https://twitter.com/intent/tweet?text=${encodedText}`, "_blank");
  };

  const downloadAsText = () => {
    const content = `
WEBSITE ROAST REPORT
====================

Score: ${result.overallScore}/100
Persona: ${result.persona}
Intensity: ${result.intensity}

HEADLINE:
"${result.wittyOneLiner}"

INTRO:
${result.critiqueIntro}

CRITIQUE:
${result.criticalRant}

CRITIQUES:
${result.categorisedCritiques.map((c, i) => `${i + 1}. [${c.category}] ${c.bulletPoint}\n   ${c.explanation}`).join("\n\n")}

ACTION PLAN:
${result.actionablePlan.map((a, i) => `${i + 1}. ${a.step} (${a.difficulty})\n   ${a.details}`).join("\n\n")}

TAILWIND TIPS:
${result.tailwindsInsults.map((t, i) => `${i + 1}. ${t}`).join("\n")}
    `.trim();

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `roast-${result.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 text-xs font-mono text-slate-400 hover:text-slate-200 bg-slate-900/50 hover:bg-slate-800/50 border border-slate-800 rounded-lg transition-all duration-200"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <Share2 className="w-3.5 h-3.5" />
        Share
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 top-full mt-2 w-48 bg-[#0e0f12] border border-slate-800 rounded-xl shadow-xl z-50 overflow-hidden">
            <button
              type="button"
              onClick={() => {
                copyToClipboard();
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-2 px-4 py-3 text-xs text-slate-300 hover:bg-slate-800/50 transition-colors"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-green-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copied ? "Copied!" : "Copy to Clipboard"}
            </button>

            <button
              type="button"
              onClick={() => {
                shareToTwitter();
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-2 px-4 py-3 text-xs text-slate-300 hover:bg-slate-800/50 transition-colors"
            >
              <Twitter className="w-3.5 h-3.5" />
              Share on Twitter
            </button>

            <button
              type="button"
              onClick={() => {
                downloadAsText();
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-2 px-4 py-3 text-xs text-slate-300 hover:bg-slate-800/50 transition-colors border-t border-slate-800"
            >
              <Download className="w-3.5 h-3.5" />
              Download Report
            </button>
          </div>
        </>
      )}
    </div>
  );
}
