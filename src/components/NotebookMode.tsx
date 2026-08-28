import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
  Play, 
  Plus, 
  Trash2, 
  ChevronUp, 
  ChevronDown, 
  Code2, 
  FileText, 
  Sparkles, 
  RotateCcw,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import * as Babel from '@babel/standalone';
import { NotebookCell } from '../types.ts';

export const NotebookMode: React.FC = () => {
  const [cells, setCells] = useState<NotebookCell[]>([
    {
      id: 'cell-1',
      type: 'markdown',
      content: `# 🪐 Dolor3v Interactive Execution Notebook

Welcome to the live interactive scratchpad! You can write interactive TypeScript/JavaScript snippets, compute data transformations, benchmark functions, or draft markdown notes.
`,
    },
    {
      id: 'cell-2',
      type: 'code',
      content: `// Dynamic math & data calculation
const computeFibonacci = (n) => {
  const seq = [0, 1];
  for (let i = 2; i < n; i++) {
    seq.push(seq[i - 1] + seq[i - 2]);
  }
  return seq;
};

const result = computeFibonacci(12);
console.log("Fibonacci sequence (12 items):", result);
return { total: result.reduce((a, b) => a + b, 0), sequence: result };
`,
      output: `Fibonacci sequence (12 items): [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89]
=> {"total":232,"sequence":[0,1,1,2,3,5,8,13,21,34,55,89]}`,
      executionTime: 4,
    },
    {
      id: 'cell-3',
      type: 'code',
      content: `// Benchmarking string operations
const start = performance.now();
const testArray = Array.from({ length: 10000 }, (_, i) => \`node-\${i * 2}\`);
const filtered = testArray.filter(item => item.endsWith('0'));
const elapsed = (performance.now() - start).toFixed(2);

console.log(\`Processed \${testArray.length} records in \${elapsed} ms\`);
return { matched: filtered.length, sample: filtered.slice(0, 5) };
`,
    },
  ]);

  const [isRunningAll, setIsRunningAll] = useState(false);

  const runCell = async (cellId: string) => {
    const targetCell = cells.find(c => c.id === cellId);
    if (!targetCell || targetCell.type !== 'code') return;

    setCells(prev => prev.map(c => c.id === cellId ? { ...c, isRunning: true, error: undefined } : c));

    const startTime = performance.now();
    const capturedLogs: string[] = [];

    const mockConsole = {
      log: (...args: any[]) => capturedLogs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')),
      warn: (...args: any[]) => capturedLogs.push('[WARN] ' + args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')),
      error: (...args: any[]) => capturedLogs.push('[ERROR] ' + args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')),
    };

    try {
      // Transpile TypeScript to JS
      const transformed = Babel.transform(targetCell.content, {
        presets: ['typescript'],
        filename: 'cell.ts',
      }).code || targetCell.content;

      // Execute in isolated async function
      const fn = new Function('console', `
        return (async () => {
          ${transformed}
        })();
      `);

      const result = await fn(mockConsole);
      const elapsed = Math.round(performance.now() - startTime);

      let finalOutput = capturedLogs.join('\n');
      if (result !== undefined) {
        const resStr = typeof result === 'object' ? JSON.stringify(result, null, 2) : String(result);
        finalOutput += (finalOutput ? '\n=> ' : '=> ') + resStr;
      }

      setCells(prev => prev.map(c => c.id === cellId ? {
        ...c,
        isRunning: false,
        output: finalOutput || '(No return value)',
        executionTime: elapsed,
        lastExecuted: new Date().toLocaleTimeString(),
        error: undefined,
      } : c));
    } catch (err: any) {
      const elapsed = Math.round(performance.now() - startTime);
      setCells(prev => prev.map(c => c.id === cellId ? {
        ...c,
        isRunning: false,
        error: err.message || String(err),
        executionTime: elapsed,
        lastExecuted: new Date().toLocaleTimeString(),
      } : c));
    }
  };

  const runAllCells = async () => {
    setIsRunningAll(true);
    for (const cell of cells) {
      if (cell.type === 'code') {
        await runCell(cell.id);
      }
    }
    setIsRunningAll(false);
  };

  const addCell = (type: 'code' | 'markdown', afterId?: string) => {
    const newCell: NotebookCell = {
      id: 'cell-' + Math.random().toString(36).substring(2, 9),
      type,
      content: type === 'code' ? '// Write your TypeScript / JS code here\n' : '### New Markdown Note\n',
    };

    if (afterId) {
      const index = cells.findIndex(c => c.id === afterId);
      const updated = [...cells];
      updated.splice(index + 1, 0, newCell);
      setCells(updated);
    } else {
      setCells(prev => [...prev, newCell]);
    }
  };

  const deleteCell = (cellId: string) => {
    if (cells.length <= 1) return;
    setCells(prev => prev.filter(c => c.id !== cellId));
  };

  const moveCell = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === cells.length - 1) return;

    const newIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...cells];
    const [moved] = updated.splice(index, 1);
    updated.splice(newIndex, 0, moved);
    setCells(updated);
  };

  return (
    <div className="flex-1 h-full bg-slate-950 text-slate-200 overflow-y-auto p-4 md:p-8 select-text">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Notebook Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h1 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" /> Interactive Execution Notebook
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">Live in-browser TypeScript runtime & markdown scratchpad</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={runAllCells}
              disabled={isRunningAll}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-md transition disabled:opacity-50"
            >
              <Play className={`w-3.5 h-3.5 ${isRunningAll ? 'animate-spin' : ''}`} />
              Run All Cells
            </button>

            <button
              onClick={() => addCell('code')}
              className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition"
            >
              <Plus className="w-3.5 h-3.5 text-cyan-400" /> + Code
            </button>

            <button
              onClick={() => addCell('markdown')}
              className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition"
            >
              <Plus className="w-3.5 h-3.5 text-purple-400" /> + Text
            </button>
          </div>
        </div>

        {/* Cells List */}
        <div className="space-y-4">
          {cells.map((cell, index) => (
            <div
              key={cell.id}
              className="rounded-xl bg-slate-900/70 border border-slate-800/80 shadow-lg overflow-hidden transition hover:border-slate-700/80"
            >
              {/* Cell Header Controls */}
              <div className="h-8 px-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <div className="flex items-center gap-2">
                  {cell.type === 'code' ? (
                    <span className="flex items-center gap-1 font-mono text-cyan-400 font-semibold">
                      <Code2 className="w-3.5 h-3.5" /> [Cell {index + 1}]
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 font-mono text-purple-400 font-semibold">
                      <FileText className="w-3.5 h-3.5" /> [Markdown]
                    </span>
                  )}
                  {cell.executionTime !== undefined && (
                    <span className="text-[10px] text-slate-500 font-mono">({cell.executionTime}ms)</span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {cell.type === 'code' && (
                    <button
                      onClick={() => runCell(cell.id)}
                      disabled={cell.isRunning}
                      className="p-1 hover:text-cyan-400 rounded transition"
                      title="Run Cell (Shift+Enter)"
                    >
                      <Play className={`w-3.5 h-3.5 ${cell.isRunning ? 'animate-spin text-cyan-400' : ''}`} />
                    </button>
                  )}
                  <button
                    onClick={() => moveCell(index, 'up')}
                    disabled={index === 0}
                    className="p-1 hover:text-white disabled:opacity-30"
                    title="Move Up"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => moveCell(index, 'down')}
                    disabled={index === cells.length - 1}
                    className="p-1 hover:text-white disabled:opacity-30"
                    title="Move Down"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteCell(cell.id)}
                    className="p-1 hover:text-red-400"
                    title="Delete Cell"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Cell Editor */}
              <div className="p-3">
                <textarea
                  value={cell.content}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCells(prev => prev.map(c => c.id === cell.id ? { ...c, content: val } : c));
                  }}
                  rows={Math.max(3, cell.content.split('\n').length)}
                  className={`w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 font-mono leading-relaxed focus:outline-none focus:border-cyan-500/60 resize-y ${
                    cell.type === 'markdown' ? 'text-purple-200' : 'text-cyan-200'
                  }`}
                  placeholder={cell.type === 'code' ? '// TypeScript/JavaScript code...' : '# Markdown title...'}
                />

                {/* Markdown Preview if markdown cell */}
                {cell.type === 'markdown' && (
                  <div className="mt-3 p-4 bg-slate-950/60 rounded-lg border border-slate-800/80 prose prose-invert prose-xs max-w-none">
                    <ReactMarkdown>{cell.content}</ReactMarkdown>
                  </div>
                )}

                {/* Code Cell Output */}
                {cell.type === 'code' && (cell.output || cell.error) && (
                  <div className={`mt-3 p-3 rounded-lg font-mono text-xs overflow-x-auto ${
                    cell.error 
                      ? 'bg-red-950/40 border border-red-800/80 text-red-300' 
                      : 'bg-slate-950 border border-slate-800 text-emerald-400'
                  }`}>
                    <div className="text-[10px] text-slate-500 mb-1 flex items-center justify-between">
                      <span>{cell.error ? '⚠️ Runtime Error' : 'Output'}</span>
                      {cell.lastExecuted && <span>{cell.lastExecuted}</span>}
                    </div>
                    <pre className="whitespace-pre-wrap">{cell.error || cell.output}</pre>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
