"use client";

import React from 'react';
import { SeatData, SeatTheme } from './types';

interface SeatProps {
  seat: SeatData;
  theme: SeatTheme;
  isSelected: boolean;
  isFiltered: boolean;
  onSelect: (seat: SeatData) => void;
}

export const Seat: React.FC<SeatProps> = ({ seat, theme, isSelected, isFiltered, onSelect }) => {
  const isOccupied = seat.status && seat.status !== 'AVAILABLE';
  const Icon = theme.icon;
  const seatId = `${seat.rowLabel}${seat.colNumber}`;

  // Smart Tooltip: Appearance depends on Row Label (e.g., Row A shows tooltip below)
  const isTopRow = seat.rowLabel === 'A';

  return (
    <div className="relative group/seat">
      <button
        disabled={isOccupied}
        onClick={() => onSelect(seat)}
        className={`
          w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex flex-col items-center justify-center transition-all duration-300 border-2
          ${isSelected 
            ? "bg-white border-white scale-110 shadow-lg z-10" 
            : isFiltered
              ? `${theme.color} border-white scale-105 opacity-100 `
              : `${theme.color} border-transparent ${isOccupied ? 'opacity-10 cursor-not-allowed' : 'opacity-40 hover:opacity-100 hover:scale-110 hover:border-white/10'}`
          }
        `}
      >
        <div className={`w-[60%] h-[20%] rounded-t-sm mb-0.5 transition-all ${isSelected ? "bg-zinc-300" : theme.accent} ${isFiltered || isSelected ? 'opacity-100' : 'opacity-20'}`} />
        <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-all ${isSelected ? "text-black" : "text-zinc-200 opacity-60 group-hover/seat:opacity-100"}`} />
        
        {isSelected && (
          <div className="absolute -top-1 right-0 w-3 h-3 bg-cyan-500 rounded-full border-2 border-black" />
        )}
      </button>

      {/* Smart Tooltip */}
      {!isOccupied && (
        <div className={`
          absolute left-1/2 -translate-x-1/2 px-3 py-2 bg-zinc-900 border border-white/10 rounded-xl opacity-0 group-hover/seat:opacity-100 transition-all duration-200 pointer-events-none z-50 shadow-2xl min-w-max
          ${isTopRow ? 'top-full mt-3' : 'bottom-full mb-3'}
        `}>
          <div className="flex flex-col items-center gap-0.5 text-center">
            <span className="text-[9px] font-black text-white/50 uppercase tracking-tighter">{theme.label}</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold text-white italic">{seatId}</span>
              <div className="w-1 h-1 rounded-full bg-zinc-800" />
              <span className="text-[10px] font-black text-cyan-400">${seat.price || 15}</span>
            </div>
          </div>
          {/* Arrow */}
          <div className={`
             absolute left-1/2 -translate-x-1/2 w-2 h-2 bg-zinc-900 border-white/10 rotate-45
             ${isTopRow ? '-top-1 border-l border-t' : '-bottom-1 border-r border-b'}
          `} />
        </div>
      )}
    </div>
  );
};
