import { 
  Armchair, 
  Crown, 
  Heart, 
  Accessibility, 
  Sparkles, 
  Gem,
  Info
} from 'lucide-react';
import { SeatTheme } from './types';

export const SEAT_THEMES: Record<string, SeatTheme & { via: string }> = {
  DEFAULT: {
    color: "bg-zinc-800 border-zinc-700 text-zinc-400",
    glow: "shadow-[0_0_15px_rgba(24,24,27,0.4)]",
    accent: "bg-cyan-500",
    via: "via-cyan-500/20",
    icon: Armchair,
    label: "All Types",
    price: 15,
    capacity: 1
  },
  STANDARD: { 
    color: "bg-zinc-800 border-zinc-700 text-zinc-400", 
    glow: "shadow-[0_0_15px_rgba(24,24,27,0.4)]", 
    accent: "bg-zinc-500",
    via: "via-zinc-500/40",
    icon: Armchair,
    label: "Standard",
    price: 15,
    capacity: 1
  },
  PREMIUM: { 
    color: "bg-cyan-600/10 border-cyan-500/30 text-cyan-400", 
    glow: "shadow-[0_0_20px_rgba(6,182,212,0.1)]", 
    accent: "bg-cyan-500",
    via: "via-cyan-500/40",
    icon: Sparkles,
    label: "Premium",
    price: 25,
    capacity: 1
  },
  VIP: { 
    color: "bg-violet-600/10 border-violet-500/30 text-violet-400", 
    glow: "shadow-[0_0_20px_rgba(139,92,246,0.1)]", 
    accent: "bg-violet-500",
    via: "via-violet-500/40",
    icon: Crown,
    label: "VIP Gold",
    price: 45,
    capacity: 1
  },
  VVIP: { 
    color: "bg-rose-600/10 border-rose-500/30 text-rose-500", 
    glow: "shadow-[0_0_25px_rgba(244,63,94,0.15)]", 
    accent: "bg-rose-500",
    via: "via-rose-500/40",
    icon: Gem,
    label: "VVIP Platinum",
    price: 75,
    capacity: 1
  },
  COUPLE: { 
    color: "bg-pink-600/10 border-pink-500/30 text-pink-500", 
    glow: "shadow-[0_0_20px_rgba(236,72,153,0.1)]", 
    accent: "bg-pink-500",
    via: "via-pink-500/40",
    icon: Heart,
    label: "Couple",
    price: 50,
    capacity: 2
  },
  WHEELCHAIR: { 
    color: "bg-emerald-600/10 border-emerald-500/30 text-emerald-400", 
    glow: "shadow-[0_0_20px_rgba(16,185,129,0.1)]", 
    accent: "bg-emerald-500",
    via: "via-emerald-500/40",
    icon: Accessibility,
    label: "Accessible",
    price: 15,
    capacity: 1
  }
};

export const STATUS_THEMES: Record<string, SeatTheme & { via: string }> = {
  BOOKED: {
    color: "bg-zinc-900 border-zinc-900 text-zinc-800 opacity-60",
    glow: "",
    accent: "bg-zinc-800",
    via: "via-zinc-800/40",
    label: "Occupied",
    icon: Armchair,
    price: 0,
    capacity: 1
  },
  LOCKED: {
    color: "bg-orange-500/10 border-orange-500/30 text-orange-500",
    glow: "shadow-[0_0_15px_rgba(249,115,22,0.1)]",
    accent: "bg-orange-500",
    via: "via-orange-500/40",
    label: "In Progress",
    icon: Info,
    price: 0,
    capacity: 1
  }
};
