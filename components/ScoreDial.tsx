"use client";

import { motion } from "motion/react";

interface ScoreDialProps {
  score: number;
  size?: number;
  strokeWidth?: number;
}

export function ScoreDial({ score, size = 144, strokeWidth = 8 }: ScoreDialProps) {
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (circumference * score) / 100;
  
  const getColor = () => {
    if (score >= 65) return "#10b981";
    if (score >= 40) return "#f59e0b";
    return "#ef4444";
  };

  const getLabel = () => {
    if (score >= 65) return "Slightly Flawed";
    if (score >= 40) return "Design Traumatized";
    return "Absolute Visual Havoc";
  };

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative flex items-center justify-center rounded-full bg-[#08080a] border border-slate-800 shadow-inner"
        style={{ width: size, height: size }}
      >
        <svg
          className="absolute"
          style={{ width: size - 16, height: size - 16 }}
          transform="rotate(-90)"
        >
          <circle
            cx={(size - 16) / 2}
            cy={(size - 16) / 2}
            r={radius}
            strokeWidth={strokeWidth - 2}
            stroke="rgba(30, 41, 59, 0.4)"
            fill="transparent"
          />
          <motion.circle
            cx={(size - 16) / 2}
            cy={(size - 16) / 2}
            r={radius}
            strokeWidth={strokeWidth}
            stroke={getColor()}
            fill="transparent"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
            strokeLinecap="round"
          />
        </svg>

        <div className="text-center z-10">
          <motion.span
            className="font-mono text-4xl sm:text-5xl font-black text-slate-100 block"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            {score}
          </motion.span>
          <span className="block font-mono text-[9px] uppercase tracking-widest text-slate-500 mt-0.5">
            UI Health Score
          </span>
        </div>
      </div>

      <motion.span
        className={`font-mono text-[10px] uppercase font-bold tracking-wider px-3 py-1 rounded-full border mt-4 ${
          score >= 65
            ? "bg-green-500/10 text-green-400 border-green-500/20"
            : score >= 40
            ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
            : "bg-red-500/10 text-red-500 border-red-500/20"
        }`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 1 }}
      >
        {getLabel()}
      </motion.span>
    </div>
  );
}
