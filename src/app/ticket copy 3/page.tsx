"use client";

import React, { useState, useMemo } from 'react';
import { 
  ArrowLeft, 
  ChevronRight, 
  Info, 
  Armchair, 
  Crown, 
  Sofa, 
  Accessibility,
  LucideIcon
} from 'lucide-react';
import Link from 'next/link';
import seatsData from './seatAdmin.json';

// Define the seat types and their visuals
const SEAT_THEMES: Record<string, { color: string, glow: string, icon: LucideIcon, label: string }> = {
  STANDARD: { 
    color: "bg-zinc-800 border-zinc-700 text-zinc-400", 
    glow: "shadow-[0_0_10px_rgba(39,39,42,0.3)]", 
    icon: Armchair,
    label: "Standard" 
  },
  PREMIUM: { 
    color: "bg-blue-600/20 border-blue-500/50 text-blue-400", 
    glow: "shadow-[0_0_15px_rgba(37,99,235,0.2)]", 
    icon: Armchair,
    label: "Premium" 
  },
  VIP: { 
    color: "bg-amber-500/20 border-amber-500/50 text-amber-500", 
    glow: "shadow-[0_0_15px_rgba(245,158,11,0.2)]", 
    icon: Crown,
    label: "VIP Gold" 
  },
  VVIP: { 
    color: "bg-red-600/20 border-red-500/50 text-red-500", 
    glow: "shadow-[0_0_20px_rgba(239,68,68,0.2)]", 
    icon: Crown,
    label: "VVIP Platinum" 
  },
  COUPLE: { 
    color: "bg-pink-600/20 border-pink-500/50 text-pink-500", 
    glow: "shadow-[0_0_15px_rgba(219,39,119,0.2)]", 
    icon: Sofa,
    label: "Couple" 
  },
  WHEELCHAIR: { 
    color: "bg-emerald-600/20 border-emerald-500/50 text-emerald-500", 
    glow: "shadow-[0_0_15px_rgba(16,185,129,0.2)]", 
    icon: Accessibility,
    label: "Accessible" 
  }
};

interface Seat {
  rowLabel: string;
  colNumber: number;
  name: string;
  type: string;
  price?: number;
  status?: 'AVAILABLE' | 'BOOKED' | 'LOCKED';
}

const BookedSeat = ['A1', "A4", "A5", "B10", "C12", "E8", "F2"];

const STATUS_THEMES: Record<string, { color: string, glow: string, label: string, icon: LucideIcon }> = {
  BOOKED: {
    color: "bg-zinc-900 border-zinc-900 text-zinc-800 opacity-60",
    glow: "",
    label: "Occupied",
    icon: Armchair
  },
  LOCKED: {
    color: "bg-orange-500/10 border-orange-500/30 text-orange-500",
    glow: "shadow-[0_0_15px_rgba(249,115,22,0.1)]",
    label: "In Progress",
    icon: Info
  }
};

export default function TicketPage() {
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);

  // Grouping by rowLabel from JSON and calculating max column
  const { rows, maxCol } = useMemo(() => {
    const groups: Record<string, Seat[]> = {};
    let maxC = 0;
    (seatsData as Seat[]).forEach(s => {
      const seat = { ...s };
      const seatId = `${seat.rowLabel}${seat.colNumber}`;
      
      // Integrate static booked seats
      if (BookedSeat.includes(seatId)) {
        seat.status = 'BOOKED';
      }

      if (!groups[seat.rowLabel]) groups[seat.rowLabel] = [];
      groups[seat.rowLabel].push(seat);
      if (seat.colNumber > maxC) maxC = seat.colNumber;
    });
    
    const sortedRows = Object.keys(groups).sort().map(label => ({
      label,
      seats: groups[label].reduce((acc, seat) => {
        acc[seat.colNumber] = seat;
        return acc;
      }, {} as Record<number, Seat>)
    }));

    return { rows: sortedRows, maxCol: maxC };
  }, []);

  const handleSeatClick = (seat: Seat) => {
    // Prevent interaction for booked or locked seats
    if (seat.status && seat.status !== 'AVAILABLE') return;

    const seatId = `${seat.rowLabel}${seat.colNumber}`;
    setSelectedSeatIds(prev => 
      prev.includes(seatId)
        ? prev.filter(id => id !== seatId)
        : [...prev, seatId]
    );

    // Subtle tactile feedback
    if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
      window.navigator.vibrate(40);
    }
  };

  const selectedSeatsData = useMemo(() => {
    return (seatsData as Seat[]).filter(s => selectedSeatIds.includes(`${s.rowLabel}${s.colNumber}`));
  }, [selectedSeatIds]);

  const totalPrice = useMemo(() => {
    return selectedSeatsData.reduce((sum, s) => sum + (s.price || 15), 0);
  }, [selectedSeatsData]);

  return (
    <div className="min-h-screen bg-[#030303] text-zinc-100 font-sans selection:bg-cyan-500/30 overflow-x-hidden pb-40">
      
      {/* HEADER NAVIGATION */}
      <header className="fixed top-0 left-0 w-full h-20 bg-black/40 backdrop-blur-3xl border-b border-zinc-800/50 flex items-center justify-between px-8 z-50">
         <div className="flex items-center gap-6">
            <Link href="/" className="p-3 hover:bg-zinc-800/50 rounded-2xl transition-all border border-transparent hover:border-zinc-700">
               <ArrowLeft className="w-5 h-5 text-zinc-400" />
            </Link>
            <div className="flex flex-col">
               <h1 className="text-sm font-black uppercase tracking-widest text-white">Spider-Man: Beyond</h1>
               <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-500 uppercase tracking-tighter">
                  <span>Grand Theatre 1</span>
                  <div className="w-1 h-1 rounded-full bg-zinc-700" />
                  <span className="text-cyan-400">Mar 28 • 19:30</span>
               </div>
            </div>
         </div>

         <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
               <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Time Remaining</span>
               <span className="text-xs font-black tabular-nums text-red-500">04:59</span>
            </div>
            <Link href="/info" className="p-3 bg-zinc-900 border border-zinc-800 rounded-2xl text-zinc-400 hover:text-white transition-all">
               <Info className="w-5 h-5" />
            </Link>
         </div>
      </header>

      {/* AMBIENT GLOW */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-indigo-600/10 blur-[150px] rounded-full pointer-events-none -translate-y-1/2 z-0" />

      <main className="relative z-10 pt-32 px-4 flex flex-col items-center">
         
         {/* THE SCREEN */}
         <div className="w-full max-w-4xl mb-24 relative flex flex-col items-center">
            <div className="w-full h-2 bg-linear-to-r from-transparent via-cyan-500 to-transparent rounded-full shadow-[0_-20px_50px_rgba(6,182,212,0.4)]" />
            <div className="mt-8 text-[10px] font-black text-zinc-700 uppercase tracking-[1.5em] text-center w-full">Screen Focus Area</div>
         </div>

         {/* THE SEAT GRID */}
         <div className="w-full overflow-x-auto pb-20 scrollbar-hide">
            <div className="flex flex-col items-center min-w-max px-20">
               {rows.map((row) => (
                 <div key={row.label} className="flex items-center gap-10 group mb-4">
                    <span className="w-6 text-center text-xs font-black text-zinc-800 group-hover:text-zinc-400 transition-colors uppercase">{row.label}</span>
                    
                    <div className="flex gap-3">
                       {Array.from({ length: maxCol }, (_, i) => i + 1).map((colNum) => {
                          const seat = row.seats[colNum];
                          
                          if (!seat) {
                            return <div key={`gap-${colNum}`} className="w-9 h-9 sm:w-11 sm:h-11 invisible" />;
                          }

                          const seatId = `${seat.rowLabel}${seat.colNumber}`;
                          const isSelected = selectedSeatIds.includes(seatId);
                          const isOccupied = seat.status && seat.status !== 'AVAILABLE';
                          
                          let theme = SEAT_THEMES[seat.type] || SEAT_THEMES.STANDARD;
                          if (seat.status === 'BOOKED') theme = STATUS_THEMES.BOOKED;
                          if (seat.status === 'LOCKED') theme = STATUS_THEMES.LOCKED;
                          
                          const Icon = (seat.status === 'LOCKED') ? Info : theme.icon;

                          return (
                            <button
                              key={seatId}
                              disabled={isOccupied}
                              onClick={() => handleSeatClick(seat)}
                              className={`
                                w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-all duration-500 relative group/seat border
                                ${isSelected 
                                  ? "bg-white border-white scale-110 shadow-[0_0_30px_rgba(255,255,255,0.3)] z-20" 
                                  : `${theme.color} ${theme.glow} ${isOccupied ? 'cursor-not-allowed' : 'hover:scale-110 hover:-translate-y-1 active:scale-95'}`
                                }
                              `}
                            >
                               <Icon className={`w-4 h-4 sm:w-5 sm:h-5 transition-colors duration-500 
                                  ${isSelected ? "text-black" : 
                                    isOccupied ? "opacity-20" : "opacity-40 group-hover/seat:opacity-100"
                                  }`} />
                               
                               {!isOccupied && (
                                 <span className={`absolute -top-6 text-[8px] font-black tracking-tighter opacity-0 group-hover/seat:opacity-100 transition-all ${isSelected ? "text-white opacity-100 -top-8" : "text-zinc-600 text-center w-max"}`}>
                                    {seatId} • ${seat.price || 15}
                                 </span>
                               )}
                            </button>
                          );
                       })}
                    </div>

                    <span className="w-6 text-center text-xs font-black text-zinc-800 group-hover:text-zinc-400 transition-colors uppercase">{row.label}</span>
                 </div>
               ))}
            </div>
         </div>

         {/* LEGEND overlay */}
         <div className="flex flex-wrap justify-center gap-8 mb-12 p-6 bg-zinc-900/40 backdrop-blur-3xl rounded-[2rem] border border-zinc-800/50">
            {Object.entries(SEAT_THEMES).map(([id, theme]) => (
               <div key={id} className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${theme.color.split(' ')[0]}`} />
                  <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{theme.label}</span>
               </div>
            ))}
            <div className="flex items-center gap-3 px-4 border-l border-zinc-800">
               <div className="w-3 h-3 rounded-full bg-zinc-900 border border-zinc-700" />
               <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Occupied</span>
            </div>
            <div className="flex items-center gap-3">
               <div className="w-3 h-3 rounded-full bg-orange-500/50" />
               <span className="text-[10px] font-black text-orange-500/80 uppercase tracking-widest">In Progress</span>
            </div>
            <div className="flex items-center gap-3">
               <div className="w-3 h-3 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
               <span className="text-[10px] font-black text-zinc-100 uppercase tracking-widest">Selected</span>
            </div>
         </div>
      </main>

      {/* CHECKOUT TRAY */}
      <footer className={`fixed bottom-10 left-1/2 -translate-x-1/2 w-full max-w-2xl px-8 z-50 transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] ${selectedSeatIds.length > 0 ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-20 opacity-0 scale-90 pointer-events-none'}`}>
         <div className="bg-zinc-900 border border-zinc-800/50 p-6 sm:p-8 rounded-[2.5rem] shadow-[0_40px_80px_rgba(0,0,0,0.8)] flex items-center justify-between gap-6 relative overflow-hidden group">
            
            {/* Background design elements */}
            <div className="absolute -right-20 -top-20 w-40 h-40 bg-indigo-600/10 blur-3xl rounded-full" />
            
            <div className="flex flex-col gap-1 relative z-10">
               <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em]">Total Investment</span>
                  <span className="bg-zinc-800 text-zinc-400 font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-widest">
                    {selectedSeatIds.length} Tickets
                  </span>
               </div>
               <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-black italic tracking-tighter text-white">${totalPrice.toFixed(2)}</span>
                  <span className="text-[10px] font-bold text-zinc-600 uppercase strike-through">No Fees</span>
               </div>
               <div className="flex gap-1.5 mt-2">
                  {selectedSeatIds.slice(0, 4).map(id => (
                    <div key={id} className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-[10px] font-black text-zinc-400 border border-zinc-700">
                       {id}
                    </div>
                  ))}
                  {selectedSeatIds.length > 4 && (
                    <div className="w-8 h-8 rounded-lg bg-black flex items-center justify-center text-[10px] font-black text-white">
                       +{selectedSeatIds.length - 4}
                    </div>
                  )}
               </div>
            </div>

            <button className="h-20 px-10 bg-indigo-600 hover:bg-indigo-500 text-white rounded-3xl font-black uppercase tracking-widest text-sm transition-all shadow-[0_20px_40px_rgba(79,70,229,0.3)] hover:shadow-[0_30px_60px_rgba(79,70,229,0.4)] hover:scale-[1.05] active:scale-95 flex items-center gap-4 group/btn">
               <span>Punt Payment</span>
               <ChevronRight className="w-5 h-5 transition-transform group-hover/btn:translate-x-1" />
            </button>
         </div>
      </footer>
    </div>
  );
}