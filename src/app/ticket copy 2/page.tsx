"use client";

import React, { useState, useMemo } from 'react';
import seatsData from './seats.json';

export default function TicketPage() {
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  const groupedSeats = useMemo(() => {
    const groups: Record<string, typeof seatsData> = {};
    seatsData.forEach(seat => {
      if (!groups[seat.row]) groups[seat.row] = [];
      groups[seat.row].push(seat);
    });
    return Object.values(groups);
  }, []);

  const handleSeatClick = (seat: typeof seatsData[0]) => {
    if (seat.status === 'booked') return;
    
    // Add vibration on mobile for tactile feedback
    if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
      window.navigator.vibrate(50);
    }

    setSelectedSeats(prev => 
      prev.includes(seat.id)
        ? prev.filter(id => id !== seat.id)
        : [...prev, seat.id]
    );
  };

  const totalPrice = useMemo(() => {
    return selectedSeats.reduce((sum, id) => {
      const seat = seatsData.find(s => s.id === id);
      return sum + (seat?.price || 0);
    }, 0);
  }, [selectedSeats]);

  const getSeatClass = (seat: typeof seatsData[0], isSelected: boolean) => {
    const baseStyle = "w-8 h-8 sm:w-10 sm:h-10 rounded-t-lg rounded-b-md flex items-center justify-center text-[10px] sm:text-xs font-semibold cursor-pointer select-none shrink-0 transition-all duration-300 relative after:content-[''] after:absolute after:bottom-[3px] after:left-[10%] after:w-[80%] after:h-[3px] after:rounded-full";

    if (seat.status === 'booked') {
      return `${baseStyle} bg-zinc-900 border border-zinc-800/50 text-zinc-700 opacity-60 cursor-not-allowed after:bg-zinc-800`;
    }
    if (isSelected) {
      return `${baseStyle} bg-cyan-500 border border-cyan-400 text-zinc-950 transform -translate-y-1 scale-110 shadow-[0_0_15px_rgba(6,182,212,0.5)] after:bg-cyan-700 z-10`;
    }
    if (seat.category === 'vip') {
      return `${baseStyle} bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/20 hover:-translate-y-1 hover:border-indigo-400 hover:shadow-[0_5px_15px_rgba(99,102,241,0.2)] after:bg-indigo-500/20 z-0 hover:z-10`;
    }
    return `${baseStyle} bg-zinc-800 border border-zinc-700 text-zinc-400 hover:bg-zinc-700 hover:-translate-y-1 hover:border-zinc-500 hover:text-white hover:shadow-[0_5px_15px_rgba(0,0,0,0.5)] after:bg-zinc-900/50 z-0 hover:z-10`;
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans p-4 sm:p-8 pb-32 flex flex-col items-center overflow-x-hidden selection:bg-cyan-500/30">
      
      {/* Background ambient glow matching the screen */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-cyan-900/20 blur-[100px] rounded-full pointer-events-none -translate-y-1/2"></div>

      <div className="text-center mb-10 relative z-10 pt-4">
        <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-tight mb-3">
          Choose Seats
        </h1>
        <p className="text-zinc-400 text-sm sm:text-base font-medium flex items-center justify-center gap-2">
          <span>Avengers: Endgame</span>
          <span className="w-1 h-1 rounded-full bg-zinc-600"></span>
          <span>IMAX 3D</span>
          <span className="w-1 h-1 rounded-full bg-zinc-600"></span>
          <span className="text-cyan-400">7:30 PM</span>
        </p>
      </div>

      <div className="w-full max-w-4xl mb-16 flex flex-col items-center relative z-10" style={{ perspective: '800px' }}>
        <div 
          className="w-full max-w-2xl h-16 sm:h-24 bg-linear-to-b from-cyan-500/20 to-transparent flex items-end justify-center pb-2 rounded-t-[100%] border-t-2 border-cyan-500/50 shadow-[0_-20px_60px_rgba(6,182,212,0.15)] mb-4"
          style={{ transform: 'rotateX(-60deg)' }}
        >
        </div>
        <div className="text-cyan-500/50 uppercase tracking-[0.5em] text-xs font-semibold">Screen</div>
      </div>

      <div className="w-full max-w-[100vw] overflow-x-auto pb-10 flex relative z-10 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-zinc-900/50 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:bg-zinc-700 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-zinc-600">
        <div className="grow shrink-0 pointer-events-none" />
        <div className="flex flex-col gap-3 sm:gap-4 px-4 sm:px-8 py-4 min-w-max shrink-0">
          {groupedSeats.map((rowSeats, rowIndex) => (
            <div key={rowIndex} className="flex items-center gap-3 sm:gap-6 group">
              <div className="w-6 sm:w-8 text-center font-bold text-zinc-600 text-xs sm:text-sm shrink-0 group-hover:text-zinc-400 transition-colors">
                {rowSeats[0].row}
              </div>
              <div className="flex gap-1.5 sm:gap-2 sm:px-4">
                {rowSeats.map((seat) => {
                  const isSelected = selectedSeats.includes(seat.id);
                  const isAisle = seat.number === 5 || seat.number === 15;
                  
                  return (
                    <div
                      key={seat.id}
                      className={`
                        ${getSeatClass(seat, isSelected)} 
                        ${isAisle ? 'mr-6 sm:mr-12' : ''}
                      `}
                      onClick={() => handleSeatClick(seat)}
                      title={`${seat.id} - $${seat.price} (${seat.category})`}
                    >
                      {seat.number}
                    </div>
                  );
                })}
              </div>
              <div className="w-6 sm:w-8 text-center font-bold text-zinc-600 text-xs sm:text-sm shrink-0 group-hover:text-zinc-400 transition-colors">
                {rowSeats[0].row}
              </div>
            </div>
          ))}
        </div>
        <div className="grow shrink-0 pointer-events-none" />
      </div>

      <div className="flex flex-wrap justify-center gap-6 sm:gap-10 mt-6 py-5 px-8 sm:py-6 sm:px-12 bg-zinc-900/30 border border-zinc-800/50 rounded-full backdrop-blur-md relative z-10">
        <div className="flex items-center gap-3 text-xs sm:text-sm text-zinc-400 font-medium">
          <div className="w-4 h-4 rounded-sm bg-zinc-800 border border-zinc-700 relative after:content-[''] after:absolute after:bottom-[2px] after:left-[10%] after:w-[80%] after:h-[2px] after:rounded-full after:bg-zinc-900/50"></div>
          <span>Available</span>
        </div>
        <div className="flex items-center gap-3 text-xs sm:text-sm text-zinc-400 font-medium">
          <div className="w-4 h-4 rounded-sm bg-indigo-500/10 border border-indigo-500/30 relative after:content-[''] after:absolute after:bottom-[2px] after:left-[10%] after:w-[80%] after:h-[2px] after:rounded-full after:bg-indigo-500/20"></div>
          <span>VIP ($25)</span>
        </div>
        <div className="flex items-center gap-3 text-xs sm:text-sm text-white font-medium">
          <div className="w-4 h-4 rounded-sm bg-cyan-500 border border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.4)] relative after:content-[''] after:absolute after:bottom-[2px] after:left-[10%] after:w-[80%] after:h-[2px] after:rounded-full after:bg-cyan-700"></div>
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-3 text-xs sm:text-sm text-zinc-600 font-medium">
          <div className="w-4 h-4 rounded-sm bg-zinc-900 border border-zinc-800/50 opacity-60 relative after:content-[''] after:absolute after:bottom-[2px] after:left-[10%] after:w-[80%] after:h-[2px] after:rounded-full after:bg-zinc-800"></div>
          <span>Booked</span>
        </div>
      </div>

      {/* Checkout Bottom Bar */}
      <div className={`fixed bottom-0 left-0 w-full py-5 px-6 sm:py-6 sm:px-12 bg-zinc-950/80 backdrop-blur-2xl border-t border-zinc-800 flex justify-between items-center z-50 transition-all duration-500 ease-in-out ${selectedSeats.length > 0 ? 'translate-y-0 shadow-[0_-20px_40px_rgba(0,0,0,0.5)]' : 'translate-y-full'}`}>
        <div className="flex flex-col max-w-[50%]">
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-zinc-400 text-xs sm:text-sm font-medium">Total Price</span>
            <span className="text-[10px] sm:text-xs font-semibold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300">
              {selectedSeats.length} {selectedSeats.length === 1 ? 'seat' : 'seats'}
            </span>
          </div>
          <span className="text-2xl sm:text-4xl font-bold text-white tracking-tight">${totalPrice.toFixed(2)}</span>
          <div className="text-[10px] sm:text-xs text-cyan-500 truncate mt-1 sm:mt-2 font-medium">
            {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None selected'}
          </div>
        </div>
        <button className="bg-cyan-500 hover:bg-cyan-400 hover:scale-[1.02] active:scale-[0.98] text-zinc-950 border-none py-3.5 px-8 sm:py-4 sm:px-10 rounded-full font-bold text-sm sm:text-base cursor-pointer transition-all duration-300 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] flex items-center justify-center gap-2 group shrink-0">
          Checkout
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>
      </div>
    </div>
  );
}