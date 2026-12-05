"use client";

import { useEffect, useState } from "react";

interface ScoreRingProps {
  score: number;
}

function getTier(score: number) {
  const roundedScore = Math.round(score);
  if (roundedScore >= 90) {
    return { label: "Very strong match", color: "#4f46e5", textClass: "text-indigo-700" };
  }
  if (roundedScore >= 75) {
    return { label: "Strong match", color: "#047857", textClass: "text-emerald-800" };
  }
  if (roundedScore >= 60) {
    return { label: "Possible match", color: "#b45309", textClass: "text-amber-800" };
  }
  return { label: "Review match", color: "#475569", textClass: "text-slate-700" };
}

export function ScoreRing({ score }: ScoreRingProps) {
  const [isFilled, setIsFilled] = useState(false);
  const roundedScore = Math.round(score);
  const tier = getTier(score);
  const radius = 43;
  const circumference = 2 * Math.PI * radius;
  const visibleScore = Math.max(0, Math.min(100, score));
  const offset = circumference * (1 - (isFilled ? visibleScore : 0) / 100);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setIsFilled(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      role="img"
      aria-label={`Match score ${roundedScore} percent, ${tier.label.toLowerCase()}`}
      className="mx-auto flex w-28 flex-col items-center gap-1 text-center"
    >
      <div className="relative grid h-28 w-28 place-items-center">
        <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="#8794a2" strokeWidth="7" />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={tier.color}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-200 motion-reduce:transition-none"
          />
        </svg>
        <span className="tabular-nums text-2xl font-bold leading-none text-slate-900">
          {roundedScore}%
        </span>
      </div>
      <span className={`text-xs font-semibold leading-5 ${tier.textClass}`}>
        {tier.label}
      </span>
    </div>
  );
}
