"use client";

import React, { useState, useMemo } from 'react';
import { 
  ArrowLeft, 
  ChevronRight, 
  Info,
  Armchair
} from 'lucide-react';
import Link from 'next/link';
import seatsData from './seatAdmin.json';
import { CinemaCanvas } from '@/components/cinema/CinemaCanvas';
import { SessionSelector } from '@/components/cinema/SessionSelector';
import { SeatData } from '@/components/cinema/types';
import { SEAT_THEMES } from '@/components/cinema/constants';

const SESSIONS = ["10:30", "13:30", "16:45", "19:30", "22:15"];
const BookedSeat = ['A1', "A4", "A5", "B10", "C12", "E8", "F2"];

export default function TicketPage() {
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [selectedSession, setSelectedSession] = useState(SESSIONS[3]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [isSimulatingLargeGrid, setIsSimulatingLargeGrid] = useState(false);

  // Syncing seats with statuses + Simulation logic
  const processedSeats = useMemo(() => {
    let baseSeats = seatsData as SeatData[];
    
    // Simulate 5,000 seats if requested
    if (isSimulatingLargeGrid) {
      const rows = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
      const simSeats: SeatData[] = [];
      rows.forEach(r => {
        for(let i=1; i<=150; i++) {
          simSeats.push({
            rowLabel: r,
            colNumber: i,
            name: `${r}${i}`,
            type: i % 10 === 0 ? 'VIP' : (i % 7 === 0 ? 'PREMIUM' : 'STANDARD'),
            price: 15
          });
        }
      });
      baseSeats = simSeats;
    }

    return baseSeats.map(s => {
      const seatId = `${s.rowLabel}${s.colNumber}`;
      if (BookedSeat.includes(seatId)) return { ...s, status: 'BOOKED' as const };
      return s;
    });
  }, [isSimulatingLargeGrid]);

  const handleSeatSelect = (seat: SeatData) => {
    // Prevent interaction for booked or locked seats
    if (seat.status && seat.status !== 'AVAILABLE') return;

    const seatId = `${seat.rowLabel}${seat.colNumber}`;
    setSelectedSeatIds(prev => 
      prev.includes(seatId)
        ? prev.filter(id => id !== seatId)
        : [...prev, seatId]
    );

    // Subtle tactile feedback
    if (typeof window !== 'undefined' && window.navigator?.vibrate) {
      window.navigator.vibrate(20);
    }
  };

  const selectedSeatsData = useMemo(() => {
    return processedSeats.filter(s => selectedSeatIds.includes(`${s.rowLabel}${s.colNumber}`));
  }, [processedSeats, selectedSeatIds]);

  const totalPrice = useMemo(() => {
    return selectedSeatsData.reduce((sum, s) => sum + (s.price || 15), 0);
  }, [selectedSeatsData]);

  const currentTheme = activeCategory ? SEAT_THEMES[activeCategory] : SEAT_THEMES.DEFAULT;

  return (
    <div className="min-h-screen bg-[#030303] text-zinc-100 font-sans selection:bg-cyan-500/30 overflow-x-hidden pb-40 transition-colors duration-1000">
      
      {/* IMMERSIVE BACKGROUND GLOW */}
      <div className={`fixed inset-0 pointer-events-none z-0 transition-opacity duration-1000 ${activeCategory ? 'opacity-20' : 'opacity-5'}`}>
         <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] blur-[120px] rounded-full transition-all duration-1000 bg-linear-to-b from-transparent ${currentTheme.via} to-transparent`} />
      </div>

      {/* HEADER NAVIGATION */}
      <header className="fixed top-0 left-0 w-full h-20 bg-black/40 backdrop-blur-3xl border-b border-white/5 flex items-center justify-between px-8 z-50">
         <div className="flex items-center gap-6">
            <Link href="/" className="p-3 hover:bg-white/5 rounded-2xl transition-all border border-transparent hover:border-white/10">
               <ArrowLeft className="w-5 h-5 text-zinc-400" />
            </Link>
            <div className="flex flex-col">
               <div className="flex items-center gap-3">
                  <h1 className="text-sm font-black uppercase tracking-widest text-white">Movie Booking</h1>
                  {activeCategory && (
                    <div className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-tighter ${currentTheme.color} border border-white/10 animate-in zoom-in-50 duration-300`}>
                      Focus: {currentTheme.label}
                    </div>
                  )}
               </div>
               <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-500 uppercase tracking-tighter">
                  <span>Grand Theatre 1</span>
                  <div className="w-1 h-1 rounded-full bg-zinc-700" />
                  <span className={`${activeCategory ? 'text-white' : 'text-cyan-400'} transition-colors duration-700`}>Mar 28 • {selectedSession}</span>
               </div>
            </div>
         </div>

         <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSimulatingLargeGrid(!isSimulatingLargeGrid)}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
            >
              Mode: {isSimulatingLargeGrid ? '5,000 Seats (Canvas)' : 'Standard Grid'}
            </button>
            <Link href="/info" className="p-3 bg-white/5 border border-white/10 rounded-2xl text-zinc-400 hover:text-white transition-all">
               <Info className="w-5 h-5" />
            </Link>
         </div>
      </header>


         <main className="relative z-10 pt-32 px-4 flex flex-col items-center">

           {/* SESSION SELECTOR */}
         <div className="mb-6">
            <SessionSelector 
                sessions={SESSIONS} 
                activeSession={selectedSession} 
                onSelect={setSelectedSession} 
            />
         </div>
         
         {/* THE CINEMATIC SCREEN */}
         <div className="w-full max-w-5xl mb-6 relative flex flex-col items-center group">
            <div 
              className={`w-full h-1.5 blur-md mb-2 transition-all duration-1000 bg-linear-to-r from-transparent to-transparent ${currentTheme.via}`} 
            />
            <div className={`w-[70%] h-0.5 transition-all duration-1000 bg-linear-to-r from-transparent to-transparent ${currentTheme.via}`} />
            <span className="mt-3 text-[8px] font-black opacity-30 group-hover:opacity-100 transition-all text-zinc-600 uppercase tracking-[1.5em] text-center">Silver Screen View</span>
         </div>

        

         {/* SEAT GRID - CANVAS VERSION */}
         <div className="w-full flex justify-center py-4">
            <CinemaCanvas 
               seats={processedSeats}
               themes={SEAT_THEMES}
               selectedIds={selectedSeatIds}
               filterCategory={activeCategory}
               onSeatSelect={handleSeatSelect}
            />
         </div>

         {/* FLOATING CATEGORY & TOTAL BAR */}
         <div className="fixed bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 z-50 animate-in slide-in-from-bottom-10 duration-700">
            {/* COMPACT CATEGORY TABS */}
            <div className="flex items-center gap-1 p-1 bg-zinc-900/60 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-2xl">
                <button 
                onClick={() => setActiveCategory(null)}
                className={`
                    px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-2
                    ${!activeCategory ? 'bg-white text-black shadow-lg' : 'text-zinc-500 hover:text-white hover:bg-white/5'}
                `}
                >
                <Armchair className="w-3 h-3" />
                All
                </button>
                {Object.entries(SEAT_THEMES).filter(([id]) => id !== 'DEFAULT').map(([id, theme]) => {
                const Icon = theme.icon;
                const isActive = activeCategory === id;
                return (
                    <button 
                    key={id}
                    onClick={() => setActiveCategory(activeCategory === id ? null : id)}
                    className={`
                        px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-2
                        ${isActive ? `bg-white text-black shadow-lg` : 'text-zinc-500 hover:text-white hover:bg-white/5'}
                    `}
                    >
                    <Icon className={`w-3 h-3 ${isActive ? 'text-black' : theme.accent.replace('bg-', 'text-')}`} />
                    {theme.label.split(' ')[0]}
                    </button>
                );
                })}
            </div>

            {/* TOTAL & CHECKOUT */}
            {selectedSeatIds.length > 0 && (
                <div className="flex items-center gap-6 px-8 py-4 bg-white border border-white rounded-3xl shadow-[0_20px_50px_rgba(255,255,255,0.1)] animate-in zoom-in-90 duration-300">
                    <div className="flex flex-col">
                        <span className="text-[8px] font-black text-zinc-400 uppercase tracking-widest">Total Price</span>
                        <span className="text-xl font-black text-black tabular-nums">${totalPrice}</span>
                    </div>
                    <div className="w-px h-8 bg-zinc-200" />
                    <button className="flex items-center gap-3 bg-black text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all active:scale-95">
                        Reserve Now
                        <ChevronRight className="w-3 h-3" />
                    </button>
                </div>
            )}
         </div>

         {/* LEGEND - MINIMALIST */}
         <div className="flex flex-wrap justify-center gap-8 mb-40 p-10 bg-zinc-900/50 backdrop-blur-2xl rounded-[3rem] border border-white/5">
            {Object.entries(SEAT_THEMES).map(([id, theme]) => (
              <div key={id} className="flex items-center gap-3">
                 <div className={`w-4 h-4 rounded-md ${theme.color} border border-white/5`} />
                 <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-none">{theme.label}</span>
              </div>
            ))}
            <div className="flex items-center gap-3 opacity-30">
               <div className="w-4 h-4 rounded-md bg-zinc-800" />
               <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest leading-none">Occupied</span>
            </div>
         </div>
      </main>

      {/* CHECKOUT TRAY */}
      <footer className={`fixed bottom-10 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-50 transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] ${selectedSeatIds.length > 0 ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-20 opacity-0 scale-90 pointer-events-none'}`}>
         <div className="bg-zinc-900 border border-zinc-800/50 p-6 sm:p-8 rounded-[2.5rem] shadow-2xl flex items-center justify-between gap-6 relative overflow-hidden">
            <div className="flex flex-col gap-1 relative z-10">
               <div className="flex items-center gap-2">
                  <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Selected Seats</span>
                  <span className="bg-white/5 text-zinc-400 font-bold text-[9px] px-2 py-0.5 rounded-full">
                    {selectedSeatIds.length}
                  </span>
               </div>
               <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black italic tracking-tighter text-white">${totalPrice.toFixed(2)}</span>
                  <span className="text-[9px] font-bold text-zinc-700 uppercase">Plus Taxes</span>
               </div>
            </div>

            <button className="h-16 px-10 bg-white text-black rounded-2xl font-black uppercase tracking-widest text-xs transition-all hover:scale-[1.05] active:scale-95 flex items-center gap-4">
               <span>Reserve Now</span>
               <ChevronRight className="w-4 h-4" />
            </button>
         </div>
      </footer>
    </div>
  );
}