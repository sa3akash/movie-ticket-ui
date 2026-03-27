"use client";

import React, { useMemo } from 'react';
import { Seat } from './Seat';
import { SeatData, SeatTheme } from './types';

interface SeatGridProps {
  seats: SeatData[];
  themes: Record<string, SeatTheme>;
  statusThemes: Record<string, SeatTheme>;
  selectedIds: string[];
  filterCategory: string | null;
  onSeatSelect: (seat: SeatData) => void;
}

export const SeatGrid: React.FC<SeatGridProps> = ({ 
  seats, 
  themes, 
  statusThemes, 
  selectedIds, 
  filterCategory, 
  onSeatSelect 
}) => {
  const { rows, maxCol } = useMemo(() => {
    const groups: Record<string, SeatData[]> = {};
    let maxC = 0;
    seats.forEach(seat => {
      if (!groups[seat.rowLabel]) groups[seat.rowLabel] = [];
      groups[seat.rowLabel].push(seat);
      if (seat.colNumber > maxC) maxC = seat.colNumber;
    });
    
    const sortedRows = Object.keys(groups).sort().map(label => ({
      label,
      seats: groups[label].reduce((acc, seat) => {
        acc[seat.colNumber] = seat;
        return acc;
      }, {} as Record<number, SeatData>)
    }));

    return { rows: sortedRows, maxCol: maxC };
  }, [seats]);

  return (
    <div className="flex flex-col items-center min-w-max px-20 py-24 overflow-visible">
      {rows.map((row) => {
        // In "All Types" mode, we show all columns including gaps.
        // In "Focus Mode", we only show matching or selected seats (isolated group).
        const colIndices = !filterCategory 
          ? Array.from({ length: maxCol }, (_, i) => i + 1)
          : Array.from({ length: maxCol }, (_, i) => i + 1).filter(colNum => {
              const seat = row.seats[colNum];
              if (!seat) return false;
              const isSelected = selectedIds.includes(`${seat.rowLabel}${seat.colNumber}`);
              const isCategoryMatch = seat.type === filterCategory;
              return isCategoryMatch || isSelected;
            });

        if (colIndices.length === 0) return null;

        return (
          <div key={row.label} className="flex items-center gap-12 mb-6 group/row animate-in fade-in slide-in-from-bottom-4 duration-500 overflow-visible">
            <span className="w-10 shrink-0 text-right text-[11px] font-black text-zinc-800 group-hover/row:text-zinc-500 transition-colors uppercase tabular-nums">{row.label}</span>
            
            <div className="flex gap-4 overflow-visible">
              {colIndices.map((colNum) => {
                const seat = row.seats[colNum];
                if (!seat) return <div key={`gap-${colNum}`} className="w-9 h-9 sm:w-11 sm:h-11" />;

                const seatId = `${seat.rowLabel}${seat.colNumber}`;
                const isSelected = selectedIds.includes(seatId);
                const isCategoryMatch = !filterCategory || seat.type === filterCategory;
                
                let theme = themes[seat.type] || themes.STANDARD;
                if (seat.status === 'BOOKED') theme = statusThemes.BOOKED;
                if (seat.status === 'LOCKED') theme = statusThemes.LOCKED;

                return (
                  <Seat 
                    key={seatId} 
                    seat={seat} 
                    theme={theme} 
                    isSelected={isSelected}
                    isFiltered={!!filterCategory && isCategoryMatch && !isSelected}
                    onSelect={onSeatSelect}
                  />
                );
              })}
            </div>

            <span className="w-10 shrink-0 text-left text-[11px] font-black text-zinc-800 group-hover/row:text-zinc-500 transition-colors uppercase tabular-nums">{row.label}</span>
          </div>
        );
      })}
    </div>
  );
};
