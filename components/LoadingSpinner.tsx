"use client";

import { motion } from "motion/react";
import { Flame } from "lucide-react";

export function LoadingSpinner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="bg-[#0e0f12] rounded-3xl border border-slate-900 p-8 sm:p-12 text-center max-w-4xl mx-auto my-8 relative overflow-hidden"
    >
      {/* Animated top border */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500 animate-pulse" />

      {/* Spinning ring with flame */}
      <div className="relative w-24 h-24 mx-auto mb-6 flex items-center justify-center">
        <motion.div
          className="absolute inset-0 rounded-full border-4 border-slate-800 border-t-orange-500"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <Flame className="w-10 h-10 text-orange-500" />
        </motion.div>
      </div>

      {/* Loading text */}
      <motion.h3
        className="font-sans font-bold text-lg text-slate-200"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        Critiquing your design...
      </motion.h3>

      <motion.p
        className="font-sans text-sm text-slate-400 max-w-md mx-auto mt-2 leading-relaxed"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        Evaluating alignment, visual hierarchy, typography pairings, and layout contrast before preparing constructive recommendations.
      </motion.p>

      {/* Shimmer effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-shimmer pointer-events-none" />
    </motion.div>
  );
}
