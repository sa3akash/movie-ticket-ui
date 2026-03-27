"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  Armchair,
  Accessibility,
  Crown,
  Sofa,
  Eraser,
  Settings2,
  ZoomIn,
  ZoomOut,
  Grid3x3,
  Layers,
  Save,
  Trash2,
  Volume2,
  Projector,
  Undo2,
  Redo2,
  Hand,
  MousePointer2,
  Maximize
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";

// --- Types ---

interface SeatType {
  id: string;
  label: string;
  color: string;
  icon: React.ElementType;
  price: number;
  capacity?: number;
}

interface SeatPayload {
  rowLabel: string;
  colNumber: number;
  name: string;
  type: string;
  capacity: number;
  x: number;
  y: number;
  isAccessible: boolean;
  rotation: number;
  sectionId: string | null;
}

// --- Constants ---

const SEAT_TYPES: SeatType[] = [
  {
    id: "STANDARD",
    label: "Standard",
    color: "bg-blue-600 shadow-[0_0_15px_rgba(37,99,235,0.3)]",
    icon: Armchair,
    price: 15,
  },
  {
    id: "PREMIUM",
    label: "Premium",
    color: "bg-purple-600 shadow-[0_0_15px_rgba(147,51,234,0.3)]",
    icon: Armchair,
    price: 20,
  },
  { 
    id: "VIP", 
    label: "VIP", 
    color: "bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]", 
    icon: Crown, 
    price: 30 
  },
  { 
    id: "VVIP", 
    label: "VVIP", 
    color: "bg-linear-to-br from-amber-400 to-red-600 shadow-[0_0_20px_rgba(220,38,38,0.4)]", 
    icon: Crown, 
    price: 50 
  },
  {
    id: "COUPLE",
    label: "Couple",
    color: "bg-pink-600 shadow-[0_0_15px_rgba(219,39,119,0.3)]",
    icon: Sofa,
    capacity: 2,
    price: 40,
  },
  {
    id: "WHEELCHAIR",
    label: "Wheelchair",
    color: "bg-emerald-600 shadow-[0_0_15px_rgba(5,150,105,0.3)]",
    icon: Accessibility,
    price: 15,
  },
  {
    id: "EMPTY",
    label: "Eraser",
    color: "bg-zinc-800 border-zinc-700",
    icon: Eraser,
    price: 0,
  },
];

// --- Helper Functions ---

function generateRowLabel(index: number): string {
  let label = "";
  let n = index;
  while (n >= 0) {
    label = String.fromCharCode((n % 26) + 65) + label;
    n = Math.floor(n / 26) - 1;
  }
  return label;
}

// --- Main Component ---

export default function AddScreenPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  
  // -- State --
  const [config, setConfig] = useState({
    name: "New Screen",
    rows: 12,
    cols: 16,
    projection: "Standard",
    sound: "Dolby 7.1",
  });

  // Editor State
  // Initialize with null first to avoid hydration mismatch, or use fixed initial state
  const [grid, setGrid] = useState<string[][]>(() => 
    Array(12).fill(null).map(() => Array(16).fill("EMPTY"))
  );
  
  // History Stack
  const [history, setHistory] = useState<string[][][]>([grid]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const [selectedToolId, setSelectedToolId] = useState<string>("STANDARD");
  const [isDragging, setIsDragging] = useState(false);
  
  // Viewport State
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);
  const [interactionMode, setInteractionMode] = useState<'paint' | 'pan'>('paint');

  const [showGridLines, setShowGridLines] = useState(true);

  // -- Actions --

  const pushHistory = (newGrid: string[][]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newGrid);
    // Limit history size if needed
    if (newHistory.length > 50) newHistory.shift();
    
    setHistory(newHistory);
    // Update index effectively
    setHistoryIndex(newHistory.length - 1);
    setGrid(newGrid);
  };

  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setGrid(history[historyIndex - 1]);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setGrid(history[historyIndex + 1]);
    }
  };

  const handleDimensionChange = (key: 'rows' | 'cols', value: string) => {
    const numValue = parseInt(value) || 0;
    const newVal = Math.max(1, numValue);
    
    setConfig(p => ({ ...p, [key]: newVal }));
    
    const newGrid = Array(key === 'rows' ? newVal : grid.length)
      .fill(null)
      .map((_, r) => {
        if (r < grid.length) {
            const row = grid[r];
            const targetCols = key === 'cols' ? newVal : grid[0].length;
            if (targetCols > row.length) {
                return [...row, ...Array(targetCols - row.length).fill("EMPTY")];
            } else {
                return row.slice(0, targetCols);
            }
        } else {
            return Array(key === 'cols' ? newVal : grid[0]?.length || 16).fill("EMPTY");
        }
      });
    
    pushHistory(newGrid);
  };

  // -- Grid Interaction --

  const handleToolSelect = (id: string) => {
    setSelectedToolId(id);
    setInteractionMode('paint');
  };

  const handleCellAction = (r: number, c: number) => {
    if (interactionMode === 'pan') return;

    const currentCell = grid[r][c];
    if (currentCell === selectedToolId) return;

    const next = grid.map((row) => [...row]);
    next[r][c] = selectedToolId;
    
    // We don't push history on every drag move, only on mouse up.
    // So for live updates we update 'grid' but not history yet.
    // However, this means standard 'undo' won't work for dragging unless we snapshot on mouse down.
    // Simplified approach: Update grid locally, push history on mouse up if changed.
    setGrid(next); 
  };
  
  // Track if grid changed during drag to push history once
  const [dragStartGrid, setDragStartGrid] = useState<string[][] | null>(null);

  const handleMouseDown = (e: React.MouseEvent, r: number, c: number) => {
    if (interactionMode === 'pan' || e.button === 1 || e.ctrlKey) {
        // Handled by canvas pan handler usually, but if on cell:
        return;
    }
    
    setDragStartGrid(grid);
    setIsDragging(true);
    handleCellAction(r, c);
  };

  const handleMouseEnter = (r: number, c: number) => {
    if (isDragging) {
      handleCellAction(r, c);
    }
  };

  // Canvas Pan Handler
  const handleCanvasMouseDown = (e: React.MouseEvent) => {
      // Middle mouse or Pan Tool
      if (interactionMode === 'pan' || e.button === 1) {
          e.preventDefault();
          setIsPanning(true);
          setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      }
  };

  // State Ref for Event Handlers to avoid re-binding
  const stateRef = useRef({
    isDragging, 
    isPanning, 
    panStart, 
    grid, 
    dragStartGrid, 
    history, 
    historyIndex,
    pan
  });

  useEffect(() => {
    stateRef.current = {
      isDragging, 
      isPanning, 
      panStart, 
      grid, 
      dragStartGrid, 
      history, 
      historyIndex,
      pan
    };
  }, [isDragging, isPanning, panStart, grid, dragStartGrid, history, historyIndex, pan]);

  useEffect(() => {
    const handleUp = () => {
        const state = stateRef.current;
        
        if (state.isDragging && state.dragStartGrid) {
            // Push to history if different
            if (JSON.stringify(state.grid) !== JSON.stringify(state.dragStartGrid)) {
                // Inline history push logic to avoid dependency issues
                const newHistory = state.history.slice(0, state.historyIndex + 1);
                newHistory.push(state.grid);
                if (newHistory.length > 50) newHistory.shift();
                
                setHistory(newHistory);
                setHistoryIndex(newHistory.length - 1);
            }
        }
        setIsDragging(false);
        setIsPanning(false);
        setDragStartGrid(null);
    };

    const handleMove = (e: MouseEvent) => {
        const state = stateRef.current;
        if (state.isPanning) {
            setPan({
                x: e.clientX - state.panStart.x,
                y: e.clientY - state.panStart.y
            });
        }
    };

    window.addEventListener("mouseup", handleUp);
    window.addEventListener("mousemove", handleMove);
    return () => {
        window.removeEventListener("mouseup", handleUp);
        window.removeEventListener("mousemove", handleMove);
    };
  }, []);

  // -- Row Actions --

  const handleFillRow = (rowIndex: number) => {
    const next = [...grid];
    next[rowIndex] = Array(config.cols).fill(selectedToolId);
    pushHistory(next);
  };

  const handleClearRow = (rowIndex: number) => {
    const next = [...grid];
    next[rowIndex] = Array(config.cols).fill("EMPTY");
    pushHistory(next);
  };

  const calculateStats = () => {
    const flat = grid.flat();
    const total = flat.filter(c => c !== "EMPTY").length;
    const types = flat.reduce((acc, curr) => {
      if (curr === "EMPTY") return acc;
      acc[curr] = (acc[curr] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return { total, types };
  };

  const stats = calculateStats();

  const handleSubmit = async () => {
    // Conversion Logic
    const seats: SeatPayload[] = [];
    let rowCharIndex = 0;

    for (let r = 0; r < config.rows; r++) {
      const rowCells = grid[r];
      // Logic: Only label rows that assume physical presence? 
      // For now, consistent labeling across all configured rows.
      const hasSeats = rowCells.some((type) => type !== "EMPTY");
      if (!hasSeats) continue; 

      const rowLabel = generateRowLabel(rowCharIndex++);

      for (let c = 0; c < config.cols; c++) {
        const type = rowCells[c];
        if (type === "EMPTY") continue;

        const seatConfig = SEAT_TYPES.find((t) => t.id === type);

        seats.push({
          rowLabel,
          colNumber: c + 1,
          name: `${rowLabel}${c + 1}`,
          type,
          capacity: seatConfig?.capacity || 1,
          x: c * 40, 
          y: r * 40,
          isAccessible: type === "WHEELCHAIR",
          rotation: 0,
          sectionId: null,
        });
      }
    }

    if (seats.length === 0) {
      toast.error("Screen must have at least one seat");
      return;
    }

    console.log(seats);

    const formData = new FormData();
    formData.append("theaterId", params.id);
    formData.append("name", config.name);
    formData.append("rows", config.rows.toString());
    formData.append("cols", config.cols.toString());
    formData.append("projectionType", config.projection);
    formData.append("soundSystem", config.sound);
    formData.append("seatMap", JSON.stringify(seats));

    // const res = await createScreen(formData);

    // if (res.success) {
    //   toast.success("Screen created successfully");
    //   router.push(`/admin/theaters/${params.id}`);
    // } else {
    //   toast.error("Failed to create screen");
    // }
  };

  return (
    <div className="flex flex-col h-screen bg-[#09090b] text-white overflow-hidden selection:bg-primary/30">
      
      {/* --- Top Navigation --- */}
      <header className="h-14 border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-md flex items-center justify-between px-4 z-50 shrink-0">
        <div className="flex items-center gap-4">
          <Link
            href={`/admin/theaters/${params.id}`}
            className="p-2 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="h-6 w-px bg-zinc-800 mx-2" />
          <div className="group flex items-center gap-2">
            <span className="text-zinc-500 font-mono text-xs uppercase tracking-wider">Screen Name</span>
            <input 
              value={config.name}
              onChange={(e) => setConfig(p => ({ ...p, name: e.target.value }))}
              className="bg-transparent border-none text-sm font-medium focus:ring-1 focus:ring-primary/50 rounded px-2 py-1 w-48 placeholder:text-zinc-700 transition-all hover:bg-zinc-800/50"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
             <Button
                variant="ghost"
                size="sm"
                className="text-zinc-400 hover:text-white gap-2"
                onClick={undo}
                disabled={historyIndex <= 0}
             >
                <Undo2 className="w-4 h-4" />
                <span className="sr-only lg:not-sr-only text-xs">Undo</span>
             </Button>
             <Button
                variant="ghost"
                size="sm"
                className="text-zinc-400 hover:text-white gap-2"
                onClick={redo}
                disabled={historyIndex >= history.length - 1}
             >
                <Redo2 className="w-4 h-4" />
                <span className="sr-only lg:not-sr-only text-xs">Redo</span>
             </Button>
          </div>
          <div className="h-4 w-px bg-zinc-800" />
          <Button 
            className="bg-zinc-100 text-zinc-900 hover:bg-white font-medium shadow-[0_0_20px_rgba(255,255,255,0.1)]"
            onClick={handleSubmit}
          >
            <Save className="w-4 h-4 mr-2" />
            Save Layout
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        
        {/* --- Left Toolbar --- */}
        <aside className="w-18 border-r border-zinc-800 bg-zinc-900/30 flex flex-col items-center py-6 gap-6 z-40">
           
           {/* Primary Tools */}
           <div className="flex flex-col gap-2">
              <ToolButton 
                 icon={MousePointer2} 
                 label="Select" 
                 isActive={interactionMode === 'paint' && selectedToolId !== 'pan'} 
                 onClick={() => setInteractionMode('paint')} 
               />
               <ToolButton 
                 icon={Hand} 
                 label="Pan Tool" 
                 isActive={interactionMode === 'pan'} 
                 onClick={() => setInteractionMode('pan')} 
               />
           </div>

           <div className="w-10 h-px bg-zinc-800" />

           {/* Seat Palette */}
           <div className="flex flex-col gap-2">
             {SEAT_TYPES.map((tool) => (
               <SeatToolButton 
                 key={tool.id}
                 tool={tool}
                 isActive={selectedToolId === tool.id && interactionMode === 'paint'}
                 onClick={() => handleToolSelect(tool.id)}
               />
             ))}
           </div>
        </aside>

        {/* --- Main Canvas --- */}
        <main 
          className={cn(
            "flex-1 relative overflow-hidden bg-[#050505]",
            interactionMode === 'pan' || isPanning ? "cursor-grab active:cursor-grabbing" : "cursor-default"
          )}
          onMouseDown={handleCanvasMouseDown}
          ref={canvasRef}
        >
          {/* Background Pattern */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage: 'radial-gradient(#333 1px, transparent 1px)',
              backgroundSize: `${30 * zoom}px ${30 * zoom}px`,
              backgroundPosition: `${pan.x}px ${pan.y}px`
            }}
          />

          {/* Floating Action Bar (Bottom Center) */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 p-1.5 rounded-2xl bg-zinc-900/90 border border-zinc-800 backdrop-blur-xl shadow-2xl z-50">
             <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl"
              onClick={() => setZoom(z => Math.max(0.5, z - 0.1))}
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            <div className="px-2 min-w-12 text-center font-mono text-xs text-zinc-300">
               {Math.round(zoom * 100)}%
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl"
              onClick={() => setZoom(z => Math.min(1.5, z + 0.1))}
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
             <div className="w-px h-4 bg-zinc-700 mx-1" />
            <Button
              variant="ghost"
              size="icon"
              className={cn("h-9 w-9 rounded-xl", !showGridLines ? "text-zinc-500" : "bg-zinc-800 text-white")}
              onClick={() => setShowGridLines(!showGridLines)}
              title="Toggle Grid Lines"
            >
              <Grid3x3 className="w-4 h-4" />
            </Button>
             <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl"
              onClick={() => { setPan({x:0,y:0}); setZoom(1); }}
              title="Reset View"
            >
              <Maximize className="w-4 h-4" />
            </Button>
          </div>

          {/* Canvas Content Container */}
          <div 
            className="absolute origin-top-left transition-transform duration-75 ease-out will-change-transform"
            style={{ 
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` 
            }}
          >
             {/* Center Content Calculation (approximate centering for initial load, usually better done via JS measuring) 
                 For now we rely on pan/zoom. 
             */}
             <div className="min-w-[1000px] min-h-[800px] p-20 flex flex-col items-center">
                
                {/* Screen Indicator */}
                <div className="w-[600px] h-12 mb-20 relative flex justify-center items-end shrink-0">
                   <div className="w-full h-1 bg-linear-to-r from-transparent via-primary/50 to-transparent shadow-[0_-10px_40px_rgba(59,130,246,0.3)]" />
                   <div className="absolute top-0 text-xs font-mono text-primary/50 tracking-[0.5em] uppercase">screen</div>
                </div>

                {/* Grid Container */}
                <div className="flex gap-4">
                   {/* Row Headers */}
                   <div className="flex flex-col gap-1 pt-8"> {/* Match column header height offset if needed? No, purely based on row height */}
                      {grid.map((_, r) => (
                        <div key={r} className="h-8 flex items-center justify-end pr-2 w-8">
                           <span className="text-zinc-500 font-mono text-xs font-medium">{generateRowLabel(r)}</span>
                        </div>
                      ))}
                   </div>

                   {/* Seats Area */}
                   <div className="relative">
                      {/* Column Headers */}
                      <div className="flex gap-1 mb-1 ml-1">
                        {Array(config.cols).fill(0).map((_, i) => (
                          <div key={i} className="w-8 h-6 text-center text-[10px] text-zinc-600 font-mono">
                            {i + 1}
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-col gap-1 p-1 rounded-xl border border-dashed border-zinc-800/50 bg-zinc-900/20">
                         {grid.map((row, r) => (
                           <div key={r} className="flex gap-1 group/row relative">
                             {/* Floating Row Actions (Outside grid) */}
                             <div className="absolute -left-20 top-0 bottom-0 flex items-center justify-end w-20 opacity-0 group-hover/row:opacity-100 transition-opacity pr-2 gap-1 pointer-events-none group-hover/row:pointer-events-auto">
                               <button 
                                 onClick={() => handleFillRow(r)}
                                 className="h-6 w-6 flex items-center justify-center bg-zinc-800 hover:bg-blue-900 text-zinc-400 hover:text-blue-400 rounded-md transition-colors"
                                 title="Fill Row"
                               >
                                 <Layers className="w-3 h-3" />
                               </button>
                               <button 
                                 onClick={() => handleClearRow(r)}
                                 className="h-6 w-6 flex items-center justify-center bg-zinc-800 hover:bg-red-900 text-zinc-400 hover:text-red-400 rounded-md transition-colors"
                                 title="Clear Row"
                               >
                                 <Trash2 className="w-3 h-3" />
                               </button>
                             </div>

                             {row.map((cellType, c) => {
                               const typeConfig = SEAT_TYPES.find(t => t.id === cellType);
                               const isActive = cellType !== "EMPTY";
                               
                               return (
                                 <div
                                   key={`${r}-${c}`}
                                   onMouseDown={(e) => handleMouseDown(e, r, c)}
                                   onMouseEnter={() => handleMouseEnter(r, c)}
                                   className={cn(
                                     "h-8 w-8 rounded-md flex items-center justify-center transition-all duration-150 relative",
                                     showGridLines && !isActive && "bg-zinc-900/40 border border-white/5",
                                     isActive ? "shadow-sm scale-[0.9]" : "hover:bg-zinc-800",
                                     isActive ? typeConfig?.color : ""
                                   )}
                                 >
                                    {isActive && typeConfig?.icon && (
                                      <typeConfig.icon className="w-4 h-4 text-white/90" />
                                    )}
                                    {cellType === "COUPLE" && (
                                      <div className="absolute inset-x-0 mx-auto bottom-1 w-full text-center scale-50 opacity-50">
                                        <div className="h-0.5 w-full bg-white/50 rounded-full" />
                                      </div>
                                    )}
                                 </div>
                               );
                             })}
                           </div>
                         ))}
                      </div>
                   </div>
                </div>

             </div>
          </div>
        </main>

        {/* --- Right Properties Panel --- */}
        <aside className="w-80 border-l border-zinc-800 bg-zinc-900/30 flex flex-col z-40 shrink-0">
           <div className="p-4 border-b border-zinc-800">
             <h3 className="text-sm font-medium text-zinc-300 flex items-center gap-2">
               <Settings2 className="w-4 h-4" />
               Configuration
             </h3>
           </div>

           <div className="p-4 space-y-8 overflow-y-auto flex-1">
             
             {/* Stats Card */}
             <div className="grid grid-cols-2 gap-3">
                <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800/50">
                   <div className="text-zinc-500 text-[10px] uppercase tracking-wider font-semibold mb-1">Capacity</div>
                   <div className="text-2xl font-bold text-white font-mono">{stats.total}</div>
                </div>
                <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800/50">
                   <div className="text-zinc-500 text-[10px] uppercase tracking-wider font-semibold mb-1">Rows</div>
                   <div className="text-2xl font-bold text-white font-mono">{config.rows}</div>
                </div>
             </div>

             {/* Dimensions */}
             <div className="space-y-4">
               <Label className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Grid Size</Label>
               <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-1.5">
                   <Label className="text-xs">Rows</Label>
                   <Input 
                     type="number" 
                     value={config.rows}
                     onChange={(e) => handleDimensionChange('rows', e.target.value)}
                     className="bg-zinc-950 border-zinc-800 font-mono text-center"
                   />
                 </div>
                 <div className="space-y-1.5">
                   <Label className="text-xs">Columns</Label>
                   <Input 
                     type="number" 
                     value={config.cols}
                     onChange={(e) => handleDimensionChange('cols', e.target.value)}
                     className="bg-zinc-950 border-zinc-800 font-mono text-center"
                   />
                 </div>
               </div>
             </div>

             {/* Tech Specs */}
             <div className="space-y-4">
                 <Label className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Specifications</Label>
                 <div className="space-y-3">
                    <div className="space-y-1.5">
                       <Label className="flex items-center gap-2 text-xs text-zinc-300">
                         <Projector className="w-3 h-3 text-zinc-500" /> Projection Type
                       </Label>
                       <Input 
                         value={config.projection}
                         onChange={(e) => setConfig(p => ({ ...p, projection: e.target.value }))}
                         className="bg-zinc-950 border-zinc-800"
                         placeholder="e.g. IMAX Laser"
                       />
                    </div>
                    <div className="space-y-1.5">
                       <Label className="flex items-center gap-2 text-xs text-zinc-300">
                          <Volume2 className="w-3 h-3 text-zinc-500" /> Sound System
                       </Label>
                       <Input 
                         value={config.sound}
                         onChange={(e) => setConfig(p => ({ ...p, sound: e.target.value }))}
                         className="bg-zinc-950 border-zinc-800"
                         placeholder="e.g. Dolby Atmos"
                       />
                    </div>
                 </div>
             </div>

             <div className="h-px bg-zinc-800" />

             {/* Legend / Info */}
             <div className="space-y-3">
               <Label className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Seat Breakdown</Label>
               <div className="space-y-1">
                  {Object.entries(stats.types).map(([typeId, count]) => {
                     const t = SEAT_TYPES.find(x => x.id === typeId);
                     if (!t) return null;
                     return (
                       <div key={typeId} className="flex items-center justify-between text-xs p-2 hover:bg-zinc-800 rounded-lg transition-colors group cursor-default">
                          <div className="flex items-center gap-2">
                             <div className={cn("w-2 h-2 rounded-full", t.color.split(" ")[0])} />
                             <span className="text-zinc-300 font-medium">{t.label}</span>
                          </div>
                          <span className="text-zinc-500 font-mono">{count}</span>
                       </div>
                     )
                  })}
               </div>
             </div>

           </div>
        </aside>

      </div>
    </div>
  );
}

// --- Sub Components ---

function SeatToolButton({ tool, isActive, onClick }: { tool: SeatType, isActive: boolean, onClick: () => void }) {
  const Icon = tool.icon;
  return (
    <div className="relative group px-2">
       <button
        onClick={onClick}
        className={cn(
          "w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 relative",
          isActive 
            ? "bg-zinc-100 text-zinc-900 shadow-xl ring-2 ring-primary ring-offset-2 ring-offset-[#09090b] z-10" 
            : "text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
        )}
      >
        <Icon className="w-5 h-5" />
        {tool.id !== "EMPTY" && (
           <div className={cn("absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full", tool.color.split(" ")[0])} />
        )}
      </button>
      
      {/* Tooltip */}
      <div className="absolute left-14 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
        <div className="bg-zinc-900 text-white text-xs px-3 py-2 rounded-lg border border-zinc-800 whitespace-nowrap shadow-xl">
           <div className="font-semibold mb-0.5">{tool.label}</div>
           <div className="text-[10px] text-zinc-500">
             {tool.capacity ? `Capacity: ${tool.capacity}` : `$${tool.price}`}
           </div>
        </div>
      </div>
    </div>
  )
}

function ToolButton({ icon: Icon, label, isActive, onClick }: { icon: React.ElementType, label: string, isActive: boolean, onClick: () => void }) {
    return (
      <div className="relative group px-2">
         <button
          onClick={onClick}
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200",
            isActive 
              ? "bg-primary text-white shadow-lg ring-2 ring-primary/50 ring-offset-2 ring-offset-[#09090b]" 
              : "text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
          )}
        >
          <Icon className="w-5 h-5" />
        </button>
        
        {/* Tooltip */}
        <div className="absolute left-14 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
          <div className="bg-zinc-900 text-white text-xs px-2 py-1.5 rounded-lg border border-zinc-800 whitespace-nowrap shadow-xl">
             <div className="font-medium">{label}</div>
          </div>
        </div>
      </div>
    )
}
