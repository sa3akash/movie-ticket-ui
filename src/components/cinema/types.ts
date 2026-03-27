import { LucideIcon } from 'lucide-react';

export interface SeatData {
  rowLabel: string;
  colNumber: number;
  name: string;
  type: string;
  price?: number;
  status?: 'AVAILABLE' | 'BOOKED' | 'LOCKED';
}

export interface SeatTheme {
  color: string;
  glow: string;
  icon: LucideIcon;
  label: string;
  accent: string;
  price: number;
  capacity: number;
}
