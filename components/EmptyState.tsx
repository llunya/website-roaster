"use client";

import { motion } from "motion/react";
import { Flame, ArrowRight } from "lucide-react";

export function EmptyState() {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="my-10 text-center py-16 bg-[#0c0d10] border border-slate-900 rounded-3xl relative overflow-hidden"
    >
      {/* Decorative gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-orange-500/5 to-transparent pointer-events-none" />

      <div className="relative z-10">
        <motion.div
          className="w-16 h-16 rounded-full bg-slate-900/60 flex items-center justify-center mx-auto text-slate-500 mb-4 border border-slate-850"
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          <Flame className="w-7 h-7" />
        </motion.div>

        <h3 className="font-sans font-bold text-base text-slate-300">
          Ready to burn?
        </h3>

        <p className="font-sans text-xs text-slate-500 max-w-sm mx-auto mt-2 leading-relaxed">
          Provide a website URL or upload a mockup screenshot, and we will deliver a highly personalized design assessment here.
        </p>

        <div className="flex items-center justify-center gap-2 mt-6 text-xs text-slate-500">
          <span>Enter URL</span>
          <ArrowRight className="w-3 h-3" />
          <span>Upload Screenshot</span>
          <ArrowRight className="w-3 h-3" />
          <span>Get Roasted</span>
        </div>
      </div>
    </motion.section>
  );
}
