"use client";

import React, { useRef, useEffect, useState, useMemo, useCallback, useLayoutEffect } from 'react';
import { SeatData, SeatTheme } from './types';

interface CinemaCanvasProps {
  seats: SeatData[];
  themes: Record<string, SeatTheme>;
  selectedIds: string[];
  filterCategory: string | null;
  onSeatSelect: (seat: SeatData) => void;
}

interface RowData {
  label: string;
  index: number;
  seats: Record<number, SeatData>;
}

export const CinemaCanvas: React.FC<CinemaCanvasProps> = ({
  seats,
  themes,
  selectedIds,
  filterCategory,
  onSeatSelect,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredSeat, setHoveredSeat] = useState<SeatData | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [containerSize, setContainerSize] = useState({ width: 1200, height: 800 });
  const [zoom, setZoom] = useState(1);
  const [isInitialized, setIsInitialized] = useState(false);

  // Constants for rendering - FIXED for high readability
  const SEAT_SIZE = 42; 
  const GAP = 8;
  const ROW_GAP = 38;
  const LABEL_WIDTH = 80;
  const TOP_PADDING = 280; 

  // Track container size for adaptive layout
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setContainerSize({
          width: containerRef.current.offsetWidth,
          height: window.innerHeight * 0.75,
        });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Process rows and dimensions
  const { rows, totalWidth, totalHeight } = useMemo(() => {
    const activeSeats = filterCategory 
        ? seats.filter(s => s.type === filterCategory || selectedIds.includes(`${s.rowLabel}${s.colNumber}`))
        : seats;

    const groups: Record<string, SeatData[]> = {};
    activeSeats.forEach(s => {
      if (!groups[s.rowLabel]) groups[s.rowLabel] = [];
      groups[s.rowLabel].push(s);
    });

    const sortedRowLabels = Object.keys(groups).sort();
    let maxCols = 0;
    sortedRowLabels.forEach(label => {
        const count = groups[label].length;
        if (filterCategory) {
            if (count > maxCols) maxCols = count;
        } else {
            groups[label].forEach(s => {
                if (s.colNumber > maxCols) maxCols = s.colNumber;
            });
        }
    });

    const processedRows: RowData[] = sortedRowLabels.map((label, index) => {
      const rowSeats = groups[label].sort((a, b) => a.colNumber - b.colNumber);
      return {
        label,
        index,
        seats: rowSeats.reduce((acc, seat, idx) => {
          const displayCol = filterCategory ? idx + 1 : seat.colNumber;
          acc[displayCol] = seat;
          return acc;
        }, {} as Record<number, SeatData>)
      };
    });

    const w = maxCols * (SEAT_SIZE + GAP) + (LABEL_WIDTH * 2);
    const h = processedRows.length * (SEAT_SIZE + ROW_GAP) + TOP_PADDING + 120;
    return { rows: processedRows, totalWidth: w, totalHeight: h };
  }, [seats, filterCategory, selectedIds]);

  // Adaptive Zoom: Fit-to-Screen for Desktop
  useLayoutEffect(() => {
    if (totalWidth > 0 && !isInitialized) {
        const isDesktop = window.innerWidth > 1024;
        const fitScale = Math.min(1.2, (containerSize.width - 100) / totalWidth);
        setZoom(isDesktop ? Math.min(1, fitScale) : Math.max(0.4, fitScale));
        setIsInitialized(true);
    }
  }, [totalWidth, containerSize.width, isInitialized]);

  const getSeatAtPos = (x: number, y: number): SeatData | null => {
    const zX = x / zoom;
    const zY = y / zoom;
    const relativeX = zX - LABEL_WIDTH - GAP;
    const relativeY = zY - TOP_PADDING;
    const rowIndex = Math.floor(relativeY / (SEAT_SIZE + ROW_GAP));
    const colIndex = Math.floor(relativeX / (SEAT_SIZE + GAP));
    const row = rows[rowIndex];
    if (!row) return null;
    const seat = row.seats[colIndex + 1]; 
    if (!seat) return null;
    const seatX = colIndex * (SEAT_SIZE + GAP) + LABEL_WIDTH + GAP;
    const seatY = rowIndex * (SEAT_SIZE + ROW_GAP) + TOP_PADDING;
    if (zX >= seatX && zX <= seatX + SEAT_SIZE && zY >= seatY && zY <= seatY + SEAT_SIZE) {
      return seat;
    }
    return null;
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(zoom, zoom);

    // 1. Cinema Hall Ambience
    const hallGlow = ctx.createLinearGradient(0, 0, 0, TOP_PADDING);
    hallGlow.addColorStop(0, 'rgba(15, 23, 42, 0.4)');
    hallGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = hallGlow;
    ctx.fillRect(0, 0, totalWidth, TOP_PADDING);

    // 2. Cinematic Curved Screen
    const screenWidth = totalWidth * 0.7;
    const screenX = (totalWidth - screenWidth) / 2;
    const screenY = 120;
    
    // Screen Glow
    const glow = ctx.createRadialGradient(totalWidth/2, screenY, 0, totalWidth/2, screenY, screenWidth/2);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.2)');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, totalWidth, screenY + 150);

    ctx.beginPath();
    ctx.moveTo(screenX, screenY);
    ctx.quadraticCurveTo(totalWidth/2, screenY - 60, screenX + screenWidth, screenY);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.shadowBlur = 50;
    ctx.shadowColor = '#38bdf8';
    ctx.stroke();
    
    ctx.shadowBlur = 0;
    ctx.font = '900 14px Inter, sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.textAlign = 'center';
    ctx.letterSpacing = '4px';
    ctx.fillText('SCREEN THIS WAY', totalWidth/2, screenY - 90);

    const getColors = (seat: SeatData, isSelected: boolean, isHovered: boolean) => {
      if (isSelected) return { top: '#ffffff', bottom: '#e4e4e7', glow: 'rgba(255, 255, 255, 0.6)' };
      const isOccupied = seat.status && seat.status !== 'AVAILABLE';
      if (isOccupied) return { top: '#18181b', bottom: '#09090b', glow: 'transparent' };

      const theme = themes[seat.type] || themes.STANDARD;
      let color = '#3f3f46';
      let dark = '#27272a';
      if (theme.accent.includes('purple')) { color = '#a855f7'; dark = '#7e22ce'; }
      else if (theme.accent.includes('yellow')) { color = '#eab308'; dark = '#a16207'; }
      else if (theme.accent.includes('pink')) { color = '#ec4899'; dark = '#be185d'; }
      else if (theme.accent.includes('cyan')) { color = '#06b6d4'; dark = '#0e7490'; }
      
      return { 
        top: isHovered ? '#ffffff' : color, 
        bottom: isHovered ? '#e4e4e7' : dark, 
        glow: isHovered ? 'rgba(255, 255, 255, 0.4)' : 'transparent' 
      };
    };

    rows.forEach((row: RowData, rowIndex: number) => {
      const y = rowIndex * (SEAT_SIZE + ROW_GAP) + TOP_PADDING;

      if (rowIndex % 2 === 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
        ctx.fillRect(LABEL_WIDTH - 10, y - 10, totalWidth - (LABEL_WIDTH - 10) * 2, SEAT_SIZE + 20);
      }

      ctx.fillStyle = '#52525b';
      ctx.font = '800 16px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(row.label, LABEL_WIDTH - 30, y + (SEAT_SIZE / 2) + 7);
      ctx.textAlign = 'left';
      ctx.fillText(row.label, totalWidth - LABEL_WIDTH + 30, y + (SEAT_SIZE / 2) + 7);

      Object.entries(row.seats).forEach(([colStr, seat]: [string, SeatData]) => {
        const col = parseInt(colStr);
        const x = (col - 1) * (SEAT_SIZE + GAP) + LABEL_WIDTH + GAP;
        const seatId = `${seat.rowLabel}${seat.colNumber}`;
        const isSelected = selectedIds.includes(seatId);
        const isHovered = hoveredSeat?.rowLabel === seat.rowLabel && hoveredSeat?.colNumber === seat.colNumber;
        const colors = getColors(seat, isSelected, isHovered);

        ctx.save();
        if (isSelected || isHovered) {
          ctx.shadowBlur = isHovered ? 30 : 20;
          ctx.shadowColor = colors.glow;
        }

        // 3D Gradient Fills
        const gradient = ctx.createLinearGradient(x, y, x, y + SEAT_SIZE);
        gradient.addColorStop(0, colors.top);
        gradient.addColorStop(1, colors.bottom);
        ctx.fillStyle = gradient;
        
        // Detailed 3D Seat Icon
        ctx.beginPath();
        ctx.roundRect(x + SEAT_SIZE * 0.15, y, SEAT_SIZE * 0.7, SEAT_SIZE * 0.6, 12); // Back
        ctx.fill();

        ctx.beginPath();
        ctx.roundRect(x + SEAT_SIZE * 0.05, y + SEAT_SIZE * 0.45, SEAT_SIZE * 0.9, SEAT_SIZE * 0.5, 14); // Cushion
        ctx.fill();

        ctx.beginPath();
        ctx.roundRect(x, y + SEAT_SIZE * 0.3, SEAT_SIZE * 0.2, SEAT_SIZE * 0.45, 8); // L arm
        ctx.roundRect(x + SEAT_SIZE * 0.8, y + SEAT_SIZE * 0.3, SEAT_SIZE * 0.2, SEAT_SIZE * 0.45, 8); // R arm
        ctx.fill();

        ctx.strokeStyle = isSelected ? '#00000022' : 'rgba(255,255,255,0.05)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
      });
    });
    ctx.restore();
  }, [rows, selectedIds, hoveredSeat, themes, totalWidth, zoom]);

  useEffect(() => { draw(); }, [draw]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePos({ x: e.clientX, y: e.clientY });

    const seat = getSeatAtPos(x, y);
    if (canvasRef.current) canvasRef.current.style.cursor = seat ? 'pointer' : 'default';
    if (seat !== hoveredSeat) setHoveredSeat(seat);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const seat = getSeatAtPos(x, y);
    if (seat) onSeatSelect(seat);
  };

  return (
    <div ref={containerRef} className="w-full relative group min-h-[600px] flex items-center justify-center overflow-hidden rounded-[3rem]">
      {/* Immersive Background Hall Glow */}
      <div className="absolute inset-0 bg-zinc-950/40 backdrop-blur-3xl shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] pointer-events-none" />
      
      <div 
        className="w-full h-full overflow-auto no-scrollbar relative p-12 flex items-start justify-center touch-pan-x touch-pan-y"
        style={{ height: `${containerSize.height}px` }}
      >
        <div 
          className="relative transition-all duration-700 ease-out origin-top mt-16 mb-20"
          style={{ width: `${totalWidth * zoom}px`, height: `${totalHeight * zoom}px` }}
        >
          <canvas
              ref={canvasRef}
              width={totalWidth * zoom}
              height={totalHeight * zoom}
              onMouseMove={handleMouseMove}
              onClick={handleClick}
              onMouseLeave={() => {
                  setHoveredSeat(null);
                  if (canvasRef.current) canvasRef.current.style.cursor = 'default';
              }}
              className="pointer-events-auto touch-auto select-none drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
          />
        </div>
      </div>

      {/* Advanced Floating Tooltip - Premium Glassmorphism Version */}
      {hoveredSeat && (
        <div 
            className="fixed z-100 pointer-events-none transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
            style={{ left: mousePos.x + 24, top: mousePos.y - 140 }}
        >
            <div className="bg-black/40 backdrop-blur-3xl border border-white/10 p-5 rounded-[2.5rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.7)] min-w-[200px] animate-in fade-in zoom-in-95 slide-in-from-bottom-4 duration-300 ring-1 ring-white/5">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-0.5">{themes[hoveredSeat.type]?.label || 'SEAT'}</span>
                        <div className="flex items-center gap-2">
                             <div className={`w-2 h-2 rounded-full ${themes[hoveredSeat.type]?.accent.replace('bg-', 'bg-text-') || 'bg-zinc-500'} shadow-[0_0_10px_currentColor]`} />
                             <span className="text-[9px] font-black text-white px-2 py-0.5 rounded-full bg-white/5 border border-white/5 uppercase">
                                {hoveredSeat.status === 'AVAILABLE' ? 'Available' : hoveredSeat.status}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-baseline gap-1 mb-5">
                    <span className="text-4xl font-black italic tracking-tighter text-white drop-shadow-sm">{hoveredSeat.rowLabel}</span>
                    <span className="text-4xl font-black italic tracking-tighter text-white drop-shadow-sm">{hoveredSeat.colNumber}</span>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                    <div>
                        <span className="block text-[8px] font-black text-zinc-500 uppercase tracking-widest mb-1">Price</span>
                        <span className="text-lg font-black text-white tabular-nums">${themes[hoveredSeat.type]?.price?.toFixed(2) || '0.00'}</span>
                    </div>
                    <div className="text-right">
                        <span className="block text-[8px] font-black text-zinc-500 uppercase tracking-widest mb-1">Capacity</span>
                        <span className="text-sm font-black text-white/90">{themes[hoveredSeat.type]?.capacity || 1} Person</span>
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* Floating Zoom Controls - Modern Glassmorphism */}
      <div className="absolute top-10 right-10 flex flex-col gap-3 z-30 opacity-0 group-hover:opacity-100 transition-all duration-500">
        <button 
          onClick={() => setZoom(Math.min(zoom + 0.1, 2))} 
          className="w-12 h-12 flex items-center justify-center bg-zinc-900/60 backdrop-blur-3xl border border-white/10 rounded-2xl text-white hover:bg-white hover:text-black transition-all shadow-2xl active:scale-90"
        >
          <span className="text-xl font-black">+</span>
        </button>
        <button 
          onClick={() => setZoom(Math.max(zoom - 0.1, 0.2))} 
          className="w-12 h-12 flex items-center justify-center bg-zinc-900/60 backdrop-blur-3xl border border-white/10 rounded-2xl text-white hover:bg-white hover:text-black transition-all shadow-2xl active:scale-90"
        >
          <span className="text-xl font-black">-</span>
        </button>
      </div>
    </div>
  );
};
