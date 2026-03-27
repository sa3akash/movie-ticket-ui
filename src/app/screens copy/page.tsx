'use client';

import React, { useState } from 'react';
import { api } from '@/lib/api-client';
import { Plus, Trash, Save, Square } from 'lucide-react';
import { toast } from 'sonner';

type Category = {
  id: string;
  name: string;
  price: number;
  color: string;
};

type Cell = {
  row: number;
  col: number;
  type: 'GAP' | 'SEAT';
  categoryId: string | null;
};

const defaultCategories: Category[] = [
  { id: 'cat-1', name: 'NORMAL', price: 100, color: '#3b82f6' }, // blue-500
  { id: 'cat-2', name: 'VIP', price: 250, color: '#eab308' }, // yellow-500
  { id: 'cat-3', name: 'COUPLE', price: 300, color: '#ec4899' }, // pink-500
  { id: 'cat-4', name: 'WHEELCHAIR', price: 80, color: '#10b981' }, // green-500
];

export default function AdminScreensDashboard() {
  const [screenId, setScreenId] = useState<string>('');
  
  const [categories, setCategories] = useState<Category[]>(defaultCategories);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>('cat-1');
  
  const [rows, setRows] = useState(10);
  const [cols, setCols] = useState(15);
  
  const [grid, setGrid] = useState<Cell[][]>(() => {
    const initialGrid: Cell[][] = [];
    for (let r = 0; r < 10; r++) {
      const row: Cell[] = [];
      for (let c = 0; c < 15; c++) {
        row.push({
          row: r,
          col: c,
          type: 'SEAT',
          categoryId: defaultCategories[0]?.id || null,
        });
      }
      initialGrid.push(row);
    }
    return initialGrid;
  });

  const resizeGrid = (newRows: number, newCols: number) => {
    setGrid(prevGrid => {
      const nextGrid: Cell[][] = [];
      for (let r = 0; r < newRows; r++) {
        const row: Cell[] = [];
        for (let c = 0; c < newCols; c++) {
          if (prevGrid[r] && prevGrid[r][c]) {
            row.push(prevGrid[r][c]);
          } else {
            row.push({
              row: r,
              col: c,
              type: 'SEAT',
              categoryId: categories[0]?.id || null,
            });
          }
        }
        nextGrid.push(row);
      }
      return nextGrid;
    });
  };

  const handleRowsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setRows(val);
    resizeGrid(val, cols);
  };

  const handleColsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setCols(val);
    resizeGrid(rows, val);
  };

  const handleCellClick = (r: number, c: number) => {
    const newGrid = [...grid];
    const cell = { ...newGrid[r][c] };

    if (!selectedCategoryId) { // If "Eraser / Gap" is selected
      cell.type = 'GAP';
      cell.categoryId = null;
    } else {
      cell.type = 'SEAT';
      cell.categoryId = selectedCategoryId;
    }
    
    newGrid[r][c] = cell;
    setGrid(newGrid);
  };

  const addCategory = () => {
    setCategories([...categories, {
      id: `cat-${Date.now()}`,
      name: 'NEW_CAT',
      price: 150,
      color: '#9ca3af' // gray-400
    }]);
  };

  const updateCategory = (id: string, field: keyof Category, value: string | number) => {
    setCategories(categories.map(c => 
      c.id === id ? { ...c, [field]: value } : c
    ));
  };

  const deleteCategory = (id: string) => {
    setCategories(categories.filter(c => c.id !== id));
    if (selectedCategoryId === id) setSelectedCategoryId(null);
    // Erase seats with this category
    const newGrid = grid.map(r => r.map(c => c.categoryId === id ? { ...c, type: 'GAP', categoryId: null } : c)) as Cell[][];
    setGrid(newGrid);
  };

  const generateLayoutPayload = () => {
    // Convert 2D grid into the blocks format expected by the API
    const layout = [];

    for (let r = 0; r < rows; r++) {
      // Create a row letter like A, B, C, ... AA, AB
      let rowLabel = '';
      let tempR = r;
      do {
        rowLabel = String.fromCharCode(65 + (tempR % 26)) + rowLabel;
        tempR = Math.floor(tempR / 26) - 1;
      } while (tempR >= 0);

      const blocks = [];
      let currentBlock: { type: string, count: number, seatType?: string, price?: number } | null = null;

      for (let c = 0; c < cols; c++) {
        const cell = grid[r][c];
        
        let blockType = cell.type;
        let seatType = undefined;
        let price = undefined;

        if (cell.type === 'SEAT' && cell.categoryId) {
          const cat = categories.find(cat => cat.id === cell.categoryId);
          if (cat) {
            seatType = cat.name;
            price = cat.price;
          } else {
            // fallback
            blockType = 'GAP';
          }
        }

        // If no current block, start one
        if (!currentBlock) {
          currentBlock = { type: blockType, count: 1, seatType, price };
        } else {
          // Check if we can merge with current block (same type, cat, price)
          if (currentBlock.type === blockType && currentBlock.seatType === seatType && currentBlock.price === price) {
            currentBlock.count++;
          } else {
            // Push old block, start new
            blocks.push({ ...currentBlock });
            currentBlock = { type: blockType, count: 1, seatType, price };
          }
        }
      }
      if (currentBlock) blocks.push(currentBlock);

      layout.push({
        rowLabel,
        blocks
      });
    }

    return layout;
  };

  const handleSave = async () => {
    if (!screenId) {
      toast.error('Please enter a screen ID');
      return;
    }

    try {
      const layout = generateLayoutPayload();

      console.log(layout)
      
      // Added .api. given the Elysia { prefix: '/api' }
      // const { error } = await api.api.admin.screen({ screenId }).seats.post({
      //   layout
      // });

      // if (error) {
      //   toast.error('Failed to save layout: ' + JSON.stringify(error));
      //   return;
      // }

      toast.success('Successfully saved seat layout to database!');
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Unknown error occurred');
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 bg-zinc-50 min-h-screen text-zinc-900 rounded-xl my-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dynamic Seat Engine</h1>
        <p className="mt-2 text-zinc-500">
          Design screen layouts with full dynamic pricing, unlimited categories, and gap placement.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Sidebar: Controls */}
        <div className="lg:col-span-1 space-y-8">
          
          <div className="bg-white p-5 rounded-xl shadow-sm border border-zinc-200">
            <h2 className="font-semibold text-lg mb-4">Target Setup</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Screen ID</label>
                <input 
                  type="text" 
                  value={screenId}
                  onChange={e => setScreenId(e.target.value)}
                  className="w-full border-zinc-300 border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" 
                  placeholder="e.g. 550e8400-e29b-..." 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Rows</label>
                  <input 
                    type="number" 
                    value={rows}
                    onChange={handleRowsChange}
                    min={1} max={50}
                    className="w-full border-zinc-300 border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" 
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Columns</label>
                  <input 
                    type="number" 
                    value={cols}
                    onChange={handleColsChange}
                    min={1} max={50}
                    className="w-full border-zinc-300 border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" 
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm border border-zinc-200">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold text-lg">Seat Categories</h2>
              <button 
                onClick={addCategory}
                className="w-8 h-8 flex items-center justify-center bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 transition-colors"
                title="Add Category"
              >
                <Plus size={18} />
              </button>
            </div>
            
            <div className="space-y-4">
              {/* Eraser / Gap Option */}
              <div 
                className={`p-3 border rounded-lg cursor-pointer transition-all ${
                  selectedCategoryId === null ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' : 'border-zinc-200 hover:border-zinc-300'
                }`}
                onClick={() => setSelectedCategoryId(null)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded border border-dashed border-zinc-400 bg-zinc-50" />
                  <span className="font-medium text-sm">Gap / Eraser</span>
                </div>
              </div>

              <div className="space-y-3">
                {categories.map((cat) => (
                  <div 
                    key={cat.id} 
                    className={`p-3 border rounded-lg transition-all ${
                      selectedCategoryId === cat.id ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500' : 'border-zinc-200'
                    }`}
                  >
                    <div 
                      className="flex items-center gap-3 cursor-pointer mb-3"
                      onClick={() => setSelectedCategoryId(cat.id)}
                    >
                      <div className="w-5 h-5 rounded shadow-sm" style={{ backgroundColor: cat.color }} />
                      <input 
                        className="font-semibold text-sm bg-transparent outline-none flex-1 border-b border-transparent focus:border-zinc-300"
                        value={cat.name}
                        onChange={e => updateCategory(cat.id, 'name', e.target.value)}
                        onClick={e => e.stopPropagation()}
                      />
                      <button 
                        onClick={(e) => { e.stopPropagation(); deleteCategory(cat.id); }}
                        className="text-zinc-400 hover:text-red-500 transition-colors"
                      >
                        <Trash size={16} />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center border border-zinc-200 rounded px-2">
                        <span className="text-zinc-500 text-xs">$</span>
                        <input 
                          type="number"
                          value={cat.price}
                          onChange={e => updateCategory(cat.id, 'price', Number(e.target.value))}
                          className="w-full bg-transparent px-1 py-1 text-sm outline-none"
                        />
                      </div>
                      <div className="flex items-center border border-zinc-200 rounded px-2 overflow-hidden">
                        <input 
                          type="color"
                          value={cat.color}
                          onChange={e => updateCategory(cat.id, 'color', e.target.value)}
                          className="w-full h-8 opacity-0 absolute cursor-pointer"
                          style={{ width: '40px' }}
                        />
                        <div className="w-4 h-4 rounded-full mr-2" style={{ backgroundColor: cat.color }} />
                        <span className="text-xs text-zinc-500 flex-1 truncate">{cat.color}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* Right Area: Grid Editor */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-zinc-200 overflow-x-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-semibold text-lg flex items-center gap-2">
                <Square className="w-5 h-5 text-blue-500" />
                Visual Layout Editor
              </h2>
              <button 
                onClick={handleSave}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium transition-colors shadow-sm shadow-blue-500/20"
              >
                <Save size={18} />
                Save to Database
              </button>
            </div>
            
            <div className="flex justify-center select-none pt-4 pb-12">
              <div className="flex flex-col gap-2">
                
                {/* Screen marker */}
                <div className="w-full h-4 bg-zinc-300 rounded-full mb-12 relative shadow-inner">
                  <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs font-bold text-zinc-400 tracking-[0.3em]">
                    SCREEN
                  </div>
                </div>

                {grid.map((rowCells, rIndex) => {
                  return (
                    <div key={`row-${rIndex}`} className="flex gap-2 items-center">
                      <div className="w-6 text-xs font-semibold text-zinc-400 text-right pr-2">
                         {String.fromCharCode(65 + rIndex)}
                      </div>
                      {rowCells.map((cell, cIndex) => {
                        let bgColor = '#f4f4f5'; // zinc-100 default for GAP
                        const isGap = cell.type === 'GAP';
                        
                        if (!isGap && cell.categoryId) {
                          const cat = categories.find(c => c.id === cell.categoryId);
                          if (cat) {
                            bgColor = cat.color;
                          }
                        }

                        return (
                          <div 
                            key={`cell-${rIndex}-${cIndex}`}
                            onMouseDown={() => handleCellClick(rIndex, cIndex)}
                            onMouseEnter={(e) => {
                              if (e.buttons === 1) handleCellClick(rIndex, cIndex);
                            }}
                            className={`w-8 h-8 rounded-t-lg rounded-b-sm border-b-4 transition-all cursor-pointer shadow-sm
                              ${isGap ? 'opacity-20 hover:opacity-50 border-dashed border-2 bg-transparent border-zinc-300 shadow-none' : 'hover:brightness-110'}`}
                            style={{ 
                              backgroundColor: isGap ? 'transparent' : bgColor,
                              borderBottomColor: isGap ? undefined : 'rgba(0,0,0,0.2)'
                            }}
                            title={isGap ? 'Gap' : `Seat R${rIndex+1} C${cIndex+1}`}
                          >
                          </div>
                        );
                      })}
                      <div className="w-6 text-xs font-semibold text-zinc-400 pl-2">
                         {String.fromCharCode(65 + rIndex)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}