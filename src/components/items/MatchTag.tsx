import React from "react";

interface MatchTagProps {
  lostItem: string;
  foundItem: string;
  score: number;
  className?: string;
}

export function MatchTag({ lostItem, foundItem, score, className = "" }: MatchTagProps) {
  return (
    <div className={`match-tag ${className}`} aria-label={`Possible match: ${lostItem} and ${foundItem}, ${Math.round(score)} percent`}>
      <div className="match-tag__report">
        <span className="match-tag__label">Lost report</span>
        <span className="truncate">{lostItem}</span>
      </div>
      <span className="match-tag__perforation" aria-hidden="true" />
      <div className="match-tag__report">
        <span className="match-tag__label">Found report</span>
        <span className="truncate">{foundItem}</span>
      </div>
      <div className="match-tag__score">
        <strong className="tabular-nums">{Math.round(score)}%</strong>
        <span>match</span>
      </div>
    </div>
  );
}
