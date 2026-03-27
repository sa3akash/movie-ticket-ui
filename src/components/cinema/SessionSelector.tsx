"use client";

import React from 'react';

interface SessionSelectorProps {
  sessions: string[];
  activeSession: string;
  onSelect: (session: string) => void;
}

export const SessionSelector: React.FC<SessionSelectorProps> = ({ sessions, activeSession, onSelect }) => {
  return (
    <div className="flex items-center gap-4 py-8 overflow-x-auto no-scrollbar scroll-smooth px-4 w-full justify-center">
      {sessions.map(session => (
        <button
          key={session}
          onClick={() => onSelect(session)}
          className={`
            px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all duration-300 border-2
            ${activeSession === session 
              ? "bg-white border-white text-black shadow-[0_10px_30px_rgba(255,255,255,0.2)] scale-110 z-10" 
              : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-white"
            }
          `}
        >
          {session}
        </button>
      ))}
    </div>
  );
};
