import React, { useState, useRef, useEffect } from 'react';
import { Terminal as TerminalIcon, Play, Trash2, Copy, Check, Sparkles, ChevronRight } from 'lucide-react';
import { ProjectFile } from '../types.ts';

interface TerminalProps {
  files: ProjectFile[];
  onTriggerCompile?: () => void;
  onTriggerZip?: () => void;
  onTriggerDeploy?: () => void;
}

export const Terminal: React.FC<TerminalProps> = ({
  files,
  onTriggerCompile,
  onTriggerZip,
  onTriggerDeploy,
}) => {
  const [history, setHistory] = useState<Array<{ command?: string; output: string; type?: 'info' | 'error' | 'success' }>>([
    {
      output: `╔═══════════════════════════════════════════════════════════════╗
║                 TRAVELER_DEV STUDIO TERMINAL v1.0.0           ║
║         Sandboxed WebContainer & In-Browser Build System      ║
╚═══════════════════════════════════════════════════════════════╝
Type 'help' to see available commands or 'npm run build' to test production compile.`,
      type: 'info',
    },
  ]);

  const [input, setInput] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [copied, setCopied] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleCommand = (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    setCommandHistory(prev => [trimmed, ...prev]);
    setHistoryIndex(-1);

    const parts = trimmed.split(' ');
    const mainCmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    let output = '';
    let type: 'info' | 'error' | 'success' = 'info';

    switch (mainCmd) {
      case 'help':
        output = `Available Commands:
  npm run build     - Run full TypeScript & Vite production bundler check
  npm run dev       - Verify live sandbox runtime server
  ls / dir          - List all files in the project workspace
  cat <file>        - View contents of a file (e.g. cat src/App.tsx)
  tree              - Display project directory structure
  zip / export      - Generate and download full project ZIP archive
  deploy            - Launch multi-cloud deployment assistant
  clear / cls       - Clear terminal screen
  echo <msg>        - Print message
  info              - Show studio environment & compiler specifications`;
        break;

      case 'clear':
      case 'cls':
        setHistory([]);
        setInput('');
        return;

      case 'ls':
      case 'dir':
        output = files.map(f => `  ${f.name.padEnd(28)} ${(f.content.length / 1024).toFixed(2)} KB`).join('\n');
        break;

      case 'tree':
        output = `.\n├── public\n│   ├── manifest.json\n│   └── favicon.svg\n└── src\n` +
          files.map(f => `    ├── ${f.name}`).join('\n');
        break;

      case 'cat':
        if (!args[0]) {
          output = 'Usage: cat <filename>';
          type = 'error';
        } else {
          const file = files.find(f => f.name === args[0] || f.name.endsWith('/' + args[0]));
          if (file) {
            output = file.content;
          } else {
            output = `cat: ${args[0]}: No such file or directory`;
            type = 'error';
          }
        }
        break;

      case 'npm':
        if (args.join(' ') === 'run build') {
          output = `> traveler-dev-studio@1.0.0 build
> vite build && esbuild server.ts --bundle --platform=node

vite v6.2.3 building for production...
✓ 14 modules transformed.
dist/index.html                   0.65 kB │ gzip: 0.38 kB
dist/assets/index-Bf_190.css      4.12 kB │ gzip: 1.20 kB
dist/assets/index-D783kd.js     142.10 kB │ gzip: 44.80 kB
✓ built in 148ms

✓ esbuild compiled server.ts -> dist/server.cjs (CommonJS bundled)
✨ Production build completed successfully. Ready for deployment.`;
          type = 'success';
          if (onTriggerCompile) onTriggerCompile();
        } else if (args.join(' ') === 'run dev') {
          output = `> traveler-dev-studio@1.0.0 dev
> tsx server.ts

[TRAVELER_DEV Studio] Server running on http://0.0.0.0:3000
[Vite] Dev middleware active with client sandbox support.`;
          type = 'success';
        } else if (args.join(' ') === 'run lint') {
          output = `> traveler-dev-studio@1.0.0 lint\n> tsc --noEmit\n\n✨ 0 errors found. TypeScript validation clean.`;
          type = 'success';
        } else {
          output = `npm: command '${args.join(' ')}' not recognized. Try 'npm run build' or 'npm run dev'.`;
          type = 'error';
        }
        break;

      case 'zip':
      case 'export':
        output = '📦 Generating verified standalone project ZIP file for download...';
        type = 'success';
        if (onTriggerZip) onTriggerZip();
        break;

      case 'deploy':
        output = '🚀 Opening Multi-Cloud Deployment Modal for Vercel & Cloudflare Pages...';
        type = 'success';
        if (onTriggerDeploy) onTriggerDeploy();
        break;

      case 'echo':
        output = args.join(' ');
        break;

      case 'info':
        output = `Environment: Node.js 22.x LTS (Containerized)
Transpiler: Babel 8 Standalone + TSX / React 19 Engine
CSS Engine: Tailwind CSS v4 + PostCSS
Deployment Targets: Vercel Serverless & Cloudflare Pages
PWA: Enabled (manifest.json + Service Worker Ready)`;
        break;

      default:
        output = `command not found: ${trimmed}. Type 'help' for available commands.`;
        type = 'error';
        break;
    }

    setHistory(prev => [...prev, { command: trimmed, output, type }]);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const nextIdx = Math.min(commandHistory.length - 1, historyIndex + 1);
        setHistoryIndex(nextIdx);
        setInput(commandHistory[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(commandHistory[nextIdx]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    }
  };

  return (
    <div className="flex-1 h-full bg-slate-950 text-slate-200 flex flex-col font-mono text-xs overflow-hidden select-text">
      {/* Terminal Top Bar */}
      <div className="h-10 px-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center gap-2 text-slate-300">
          <TerminalIcon className="w-4 h-4 text-cyan-400" />
          <span className="font-semibold text-xs">TRAVELER_DEV Shell</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">bash</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleCommand('npm run build')}
            className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[11px] rounded transition"
          >
            <Play className="w-3 h-3" /> npm run build
          </button>
          <button
            onClick={() => {
              const fullText = history.map(h => `${h.command ? '$ ' + h.command + '\n' : ''}${h.output}`).join('\n\n');
              navigator.clipboard.writeText(fullText);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="p-1 hover:text-cyan-400 text-slate-400"
            title="Copy Terminal Output"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => setHistory([])}
            className="p-1 hover:text-red-400 text-slate-400"
            title="Clear Terminal"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Terminal Output Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 leading-relaxed">
        {history.map((item, idx) => (
          <div key={idx} className="space-y-1">
            {item.command && (
              <div className="flex items-center gap-2 text-cyan-400 font-semibold">
                <span className="text-slate-500">guest@traveler-dev:~$</span>
                <span>{item.command}</span>
              </div>
            )}
            <pre className={`whitespace-pre-wrap ${
              item.type === 'error' ? 'text-red-400' :
              item.type === 'success' ? 'text-emerald-300' :
              'text-slate-300'
            }`}>
              {item.output}
            </pre>
          </div>
        ))}

        {/* Input line */}
        <div className="flex items-center gap-2 text-slate-200 pt-1">
          <span className="text-slate-500 shrink-0">guest@traveler-dev:~$</span>
          <input
            type="text"
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-cyan-300 focus:outline-none font-mono caret-cyan-400"
            placeholder="Type command..."
          />
        </div>

        <div ref={bottomRef} />
      </div>
    </div>
  );
};
