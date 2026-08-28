import { ProjectFile, ProjectTemplate } from '../types.ts';

export const defaultProjectFiles: ProjectFile[] = [
  {
    name: 'src/App.tsx',
    language: 'typescript',
    isEntry: true,
    content: `import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Activity, 
  Layers, 
  ShieldCheck, 
  Cpu, 
  Flame, 
  RefreshCw, 
  CheckCircle2, 
  Zap, 
  Terminal, 
  Code2, 
  ArrowUpRight 
} from 'lucide-react';

export default function App() {
  const [metrics, setMetrics] = useState({
    cpu: 32,
    memory: 48,
    requests: 1420,
    latency: 18,
    activeTasks: 7,
  });

  const [activeTab, setActiveTab] = useState<'overview' | 'nodes' | 'analytics'>('overview');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [logs, setLogs] = useState<string[]>([
    '[SYSTEM] Sandbox compiler initialized successfully.',
    '[VITE] Module hot-swapped in 14ms.',
    '[AI] Contextual intelligence engine attached.',
  ]);

  useEffect(() => {
    const timer = setInterval(() => {
      setMetrics((prev) => ({
        cpu: Math.min(98, Math.max(12, prev.cpu + Math.floor(Math.random() * 11) - 5)),
        memory: Math.min(95, Math.max(25, prev.memory + Math.floor(Math.random() * 7) - 3)),
        requests: prev.requests + Math.floor(Math.random() * 5),
        latency: Math.min(80, Math.max(12, prev.latency + Math.floor(Math.random() * 5) - 2)),
        activeTasks: Math.min(24, Math.max(2, prev.activeTasks + Math.floor(Math.random() * 3) - 1)),
      }));
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const triggerRefresh = () => {
    setIsRefreshing(true);
    setLogs((prev) => [
      \`[ACTION] Manual sync trigger at \${new Date().toLocaleTimeString()}\`,
      ...prev.slice(0, 5)
    ]);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 md:p-8 selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Background ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 -left-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-cyan-500/20 text-white">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white">TRAVELER_DEV Engine</h1>
                <span className="px-2 py-0.5 text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Live Sandbox
                </span>
              </div>
              <p className="text-xs text-slate-400">High-Performance Client Transpiler & Dynamic Runtime</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={triggerRefresh}
              className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-medium rounded-lg border border-slate-700/60 transition shadow-sm active:scale-95"
            >
              <RefreshCw className={\`h-3.5 w-3.5 \${isRefreshing ? 'animate-spin text-cyan-400' : ''}\`} />
              Sync Engine
            </button>
            <div className="text-right hidden sm:block">
              <div className="text-xs font-mono text-cyan-400 font-semibold">{metrics.latency} ms</div>
              <div className="text-[10px] text-slate-500">RTT Latency</div>
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 backdrop-blur-sm relative overflow-hidden group hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>CPU Core Load</span>
              <Cpu className="h-4 w-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-bold text-white font-mono">{metrics.cpu}%</div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
              <div 
                className="bg-cyan-500 h-full rounded-full transition-all duration-500" 
                style={{ width: \`\${metrics.cpu}%\` }}
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 backdrop-blur-sm relative overflow-hidden group hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>Memory Heap</span>
              <Activity className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="text-2xl font-bold text-white font-mono">{metrics.memory}%</div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
              <div 
                className="bg-indigo-500 h-full rounded-full transition-all duration-500" 
                style={{ width: \`\${metrics.memory}%\` }}
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 backdrop-blur-sm relative overflow-hidden group hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>Throughput</span>
              <Flame className="h-4 w-4 text-amber-400" />
            </div>
            <div className="text-2xl font-bold text-white font-mono">{metrics.requests.toLocaleString()}</div>
            <p className="text-[10px] text-slate-500 mt-2">req / minute (real-time)</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 backdrop-blur-sm relative overflow-hidden group hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>Active Threads</span>
              <Layers className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold text-white font-mono">{metrics.activeTasks}</div>
            <p className="text-[10px] text-emerald-400/80 mt-2 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" /> All workers nominal
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 border-b border-slate-800 pb-2">
          {(['overview', 'nodes', 'analytics'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={\`px-4 py-2 text-xs font-semibold rounded-lg capitalize transition \${
                activeTab === tab 
                  ? 'bg-slate-800 text-white shadow-sm border border-slate-700' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }\`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-cyan-400" /> Dynamic Live Code Playground
                </h2>
                <span className="text-[10px] font-mono text-slate-400">Transpiler: Babel 8 + ESM</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                You can edit <code className="px-1.5 py-0.5 bg-slate-800 text-cyan-300 rounded font-mono text-[11px]">src/App.tsx</code> or any component file in the left editor. The preview compiler automatically detects TypeScript, Tailwind classes, and JSX, rendering your changes instantly with zero-latency.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-xs font-semibold text-white">Sandboxed iFrame</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">Isolated DOM context with full error catching & console forwarding.</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-start gap-3">
                  <Code2 className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-xs font-semibold text-white">Full ESM Bundling</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">Direct unbundled module graph with live CDN imports resolution.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Live Terminal Log Box */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs">
              <div className="flex items-center justify-between text-slate-400 pb-2 mb-2 border-b border-slate-800/80">
                <div className="flex items-center gap-2 text-slate-300">
                  <Terminal className="h-3.5 w-3.5 text-cyan-400" /> Runtime Events
                </div>
                <span className="text-[10px] text-slate-500">Live stream</span>
              </div>
              <div className="space-y-1 text-slate-400 text-[11px]">
                {logs.map((log, i) => (
                  <div key={i} className="truncate">
                    <span className="text-cyan-500 mr-1.5">›</span> {log}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-gradient-to-b from-slate-900/80 to-slate-900/40 border border-slate-800">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Deployment Target</h2>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/60">
                  <span className="text-xs font-medium text-slate-200">Vercel Edge</span>
                  <span className="text-[10px] px-2 py-0.5 bg-cyan-500/10 text-cyan-400 rounded-md font-mono">Ready</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/60">
                  <span className="text-xs font-medium text-slate-200">Cloudflare Pages</span>
                  <span className="text-[10px] px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded-md font-mono">Ready</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/60">
                  <span className="text-xs font-medium text-slate-200">Production ZIP</span>
                  <span className="text-[10px] px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-md font-mono">Verified</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
`,
  },
  {
    name: 'src/components/Header.tsx',
    language: 'typescript',
    content: `import React from 'react';
import { Sparkles, Terminal } from 'lucide-react';

export const Header: React.FC<{ title?: string }> = ({ title = 'TRAVELER_DEV Studio Preview' }) => {
  return (
    <header className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-cyan-400" />
        <h1 className="text-sm font-bold text-white tracking-wide">{title}</h1>
      </div>
      <div className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Online
      </div>
    </header>
  );
};
`,
  },
  {
    name: 'src/index.css',
    language: 'css',
    content: `@import "tailwindcss";

@layer base {
  body {
    background-color: #020617;
    color: #f8fafc;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  }
}
`,
  },
  {
    name: 'index.html',
    language: 'html',
    content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>TRAVELER_DEV Live Sandbox</title>
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body class="bg-slate-950 text-slate-100">
    <div id="root"></div>
  </body>
</html>
`,
  },
  {
    name: 'package.json',
    language: 'json',
    content: `{
  "name": "traveler-dev-app",
  "private": true,
  "version": "1.0.0",
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "lucide-react": "^0.475.0"
  }
}
`,
  },
  {
    name: 'README.md',
    language: 'markdown',
    content: `# TRAVELER_DEV Studio Sandbox Project

This project compiles directly in the in-browser sandbox compiler.
You can:
1. Edit files live in the Monaco Editor
2. Add new files or components via the sidebar
3. View real-time logs and transpilation in the Terminal and Preview Sandbox
4. Deploy directly to Vercel or Cloudflare Pages
5. Export as a standalone verified ZIP file
`,
  },
];

export const projectTemplates: ProjectTemplate[] = [
  {
    id: 'react-dashboard',
    name: 'React 19 System Dashboard',
    description: 'Modern Tailwind CSS + Lucide Icons reactive dashboard with real-time metrics',
    iconName: 'LayoutDashboard',
    files: defaultProjectFiles,
  },
  {
    id: 'canvas-engine',
    name: 'HTML5 Interactive Particle Canvas',
    description: 'Smooth 60fps generative particle simulation in pure TypeScript and React',
    iconName: 'Activity',
    files: [
      {
        name: 'src/App.tsx',
        language: 'typescript',
        isEntry: true,
        content: `import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Play, Pause, RefreshCw, Slider } from 'lucide-react';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [particleCount, setParticleCount] = useState(80);
  const [speed, setSpeed] = useState(1.5);
  const [isRunning, setIsRunning] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 600);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 400);

    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      color: string;
    }> = [];

    const colors = ['#38bdf8', '#818cf8', '#ec4899', '#34d399', '#fbbf24'];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * speed,
        vy: (Math.random() - 0.5) * speed,
        radius: Math.random() * 3 + 1.5,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    const render = () => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
      ctx.fillRect(0, 0, width, height);

      particles.forEach((p, idx) => {
        if (isRunning) {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Draw connections
        for (let j = idx + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 80) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = \`rgba(148, 163, 184, \${1 - dist / 80 * 0.8})\`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      });

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationId);
  }, [particleCount, speed, isRunning]);

  return (
    <div className="h-screen w-screen bg-slate-950 text-white flex flex-col p-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-cyan-400" />
          <h1 className="font-bold text-sm">Interactive Quantum Field</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 text-xs font-semibold rounded-lg hover:bg-slate-700"
          >
            {isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isRunning ? 'Pause' : 'Resume'}
          </button>
        </div>
      </div>
      <div className="flex-1 mt-4 relative rounded-xl border border-slate-800 overflow-hidden bg-slate-900/40">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>
    </div>
  );
}
`,
      },
      {
        name: 'index.html',
        language: 'html',
        content: `<!DOCTYPE html>
<html>
  <head>
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body class="bg-slate-950">
    <div id="root"></div>
  </body>
</html>
`,
      },
    ],
  },
];
