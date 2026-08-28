import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  RefreshCw, 
  ExternalLink, 
  Smartphone, 
  Tablet, 
  Monitor, 
  Maximize2, 
  Minimize2, 
  Terminal, 
  QrCode, 
  AlertTriangle, 
  CheckCircle, 
  Play, 
  RotateCw,
  X,
  Copy,
  Check
} from 'lucide-react';
import * as Babel from '@babel/standalone';
import QRCode from 'qrcode';
import { ProjectFile, DeviceViewport, ConsoleMessage } from '../types.ts';

interface LivePreviewProps {
  files: ProjectFile[];
  onLogReceived?: (log: ConsoleMessage) => void;
  isCompiling?: boolean;
  onCompilationEnd?: (success: boolean, error?: string) => void;
}

export const LivePreview: React.FC<LivePreviewProps> = ({
  files,
  onLogReceived,
  isCompiling: externalIsCompiling,
  onCompilationEnd,
}) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [viewport, setViewport] = useState<DeviceViewport>('responsive');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [zoom, setZoom] = useState<number>(100);
  const [showConsole, setShowConsole] = useState<boolean>(false);
  const [consoleLogs, setConsoleLogs] = useState<ConsoleMessage[]>([]);
  const [compileError, setCompileError] = useState<string | null>(null);
  const [isBuilding, setIsBuilding] = useState<boolean>(false);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [reloadTrigger, setReloadTrigger] = useState<number>(0);

  // Generate QR code for mobile live sharing
  useEffect(() => {
    QRCode.toDataURL(window.location.href, { margin: 2, width: 220 })
      .then((url) => setQrCodeDataUrl(url))
      .catch((err) => console.error('QR code error', err));
  }, []);

  // Listen to messages from preview iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.data || typeof event.data !== 'object') return;
      if (event.data.source === 'traveler-preview' || event.data.source === 'dolor3v-preview') {
        const msg: ConsoleMessage = {
          id: Math.random().toString(36).substring(2, 9),
          type: event.data.type || 'log',
          message: typeof event.data.payload === 'string' ? event.data.payload : JSON.stringify(event.data.payload),
          timestamp: new Date().toLocaleTimeString(),
          stack: event.data.stack,
        };

        setConsoleLogs((prev) => [msg, ...prev].slice(0, 100));
        if (onLogReceived) {
          onLogReceived(msg);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onLogReceived]);

  // Transpile and compile project files into standalone HTML string
  const compiledHtml = useMemo(() => {
    try {
      setCompileError(null);
      setIsBuilding(true);

      const entryFile = files.find(f => f.name === 'src/App.tsx' || f.name === 'src/main.tsx' || f.name === 'src/index.tsx' || f.isEntry) || files.find(f => f.name.endsWith('.tsx') || f.name.endsWith('.jsx'));
      const cssFiles = files.filter(f => f.name.endsWith('.css'));

      if (!entryFile) {
        throw new Error('No entry component found (e.g. src/App.tsx). Please create an entry file.');
      }

      // Collect all local modules and transpile them using Babel standalone with CommonJS module transform
      const transpiledModules: Record<string, string> = {};

      for (const file of files) {
        if (file.name.endsWith('.tsx') || file.name.endsWith('.ts') || file.name.endsWith('.jsx') || file.name.endsWith('.js')) {
          try {
            const transformed = Babel.transform(file.content, {
              presets: [
                ['react', { runtime: 'classic' }],
                'typescript',
                ['env', { modules: 'commonjs' }],
              ],
              filename: file.name,
            });
            transpiledModules[file.name] = transformed.code || '';
          } catch (transformErr: any) {
            console.error(`Transpilation error in ${file.name}:`, transformErr);
            throw new Error(`[Babel Error in ${file.name}]: ${transformErr.message}`);
          }
        }
      }

      // Extract raw css contents
      const combinedCss = cssFiles.map(c => c.content).join('\n');

      // Create virtual CommonJS module bundle registry
      const virtualBundleCode = `
        const __modules__ = {};
        const __moduleCache__ = {};

        function __defineModule__(name, factory) {
          __modules__[name] = factory;
        }

        function __require__(name, fromFile = '') {
          // 1. Resolve known global / external packages
          if (name === 'react' || name === 'React') return window.React;
          if (name === 'react/jsx-runtime') return window.ReactJsxRuntime || window.React;
          if (name === 'react-dom' || name === 'ReactDOM') return window.ReactDOM;
          if (name === 'react-dom/client') return window.ReactDOMClient || { createRoot: (el) => window.ReactDOM.createRoot(el) };
          if (name === 'lucide-react') return window.LucideIcons;
          if (name === 'canvas-confetti') return window.confetti;
          if (name === 'clsx') return window.clsx || ((...args) => args.filter(Boolean).join(' '));
          if (name === 'tailwind-merge') return window.tailwindMerge || { twMerge: (...args) => args.filter(Boolean).join(' ') };
          if (name === 'motion/react' || name === 'framer-motion') return window.FramerMotion || {};

          // 2. Relative resolution for internal project workspace files
          let resolved = name;
          if (name.startsWith('.')) {
            const dir = fromFile.includes('/') ? fromFile.substring(0, fromFile.lastIndexOf('/')) : '';
            const parts = (dir ? dir + '/' + name : name).split('/');
            const cleanParts = [];
            for (const p of parts) {
              if (p === '.' || p === '') continue;
              if (p === '..') cleanParts.pop();
              else cleanParts.push(p);
            }
            resolved = cleanParts.join('/');
          }

          // Try exact match or common extensions
          const candidates = [
            resolved,
            resolved + '.tsx',
            resolved + '.ts',
            resolved + '.jsx',
            resolved + '.js',
            resolved + '/index.tsx',
            resolved + '/index.ts',
            resolved + '/index.jsx',
            resolved + '/index.js',
            'src/' + resolved,
            'src/' + resolved + '.tsx',
            'src/' + resolved + '.ts',
            'src/' + resolved + '.jsx',
            'src/' + resolved + '.js',
          ];

          for (const cand of candidates) {
            if (__moduleCache__[cand]) return __moduleCache__[cand];
            if (__modules__[cand]) {
              const module = { exports: {} };
              __moduleCache__[cand] = module.exports;
              __modules__[cand](module.exports, (mod) => __require__(mod, cand), module);
              __moduleCache__[cand] = module.exports;
              return module.exports;
            }
          }

          console.warn('[TRAVELER_DEV Sandbox] Could not resolve module:', name, 'from', fromFile);
          return {};
        }

        // Register each workspace file
        ${Object.entries(transpiledModules).map(([filename, code]) => `
          __defineModule__(${JSON.stringify(filename)}, function(exports, require, module) {
            try {
              ${code}
            } catch(e) {
              console.error("[Module Execution Error: " + ${JSON.stringify(filename)} + "]", e);
              throw e;
            }
          });
        `).join('\n')}
      `;

      // Build complete HTML srcdoc with ESM import maps, Tailwind CDN, and console proxy
      const htmlOutput = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>TRAVELER_DEV Preview Sandbox</title>
          
          <!-- Tailwind CSS CDN -->
          <script src="https://cdn.tailwindcss.com"></script>
          <script>
            tailwind.config = {
              darkMode: 'class',
              theme: {
                extend: {
                  colors: {
                    slate: {
                      950: '#020617',
                    }
                  }
                }
              }
            }
          </script>

          <style>
            ${combinedCss}
            /* Custom scrollbar and reset */
            * {
              box-sizing: border-box;
            }
            body {
              margin: 0;
              padding: 0;
              background-color: #020617;
              color: #f8fafc;
              font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            }
            #error-overlay {
              display: none;
              position: fixed;
              inset: 0;
              background: rgba(15, 23, 42, 0.95);
              color: #f87171;
              padding: 24px;
              font-family: monospace;
              font-size: 13px;
              z-index: 999999;
              overflow: auto;
            }
          </style>
        </head>
        <body class="bg-slate-950 text-slate-100">
          <div id="root"></div>

          <div id="error-overlay">
            <h2 style="color: #ef4444; font-size: 16px; font-weight: bold; margin-bottom: 12px;">⚠️ Runtime Execution Error</h2>
            <div id="error-message" style="white-space: pre-wrap; margin-bottom: 16px; color: #fee2e2;"></div>
            <pre id="error-stack" style="color: #94a3b8; font-size: 11px;"></pre>
          </div>

          <!-- Console & Error Interceptor -->
          <script>
            (function() {
              function send(type, payload, stack) {
                try {
                  window.parent.postMessage({
                    source: 'traveler-preview',
                    type: type,
                    payload: payload,
                    stack: stack
                  }, '*');
                } catch(e) {}
              }

              const origLog = console.log;
              const origWarn = console.warn;
              const origError = console.error;
              const origInfo = console.info;

              console.log = function(...args) {
                origLog.apply(console, args);
                send('log', args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
              };
              console.warn = function(...args) {
                origWarn.apply(console, args);
                send('warn', args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
              };
              console.error = function(...args) {
                origError.apply(console, args);
                send('error', args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
              };
              console.info = function(...args) {
                origInfo.apply(console, args);
                send('info', args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
              };

              const isResizeObserverError = function(msg) {
                if (!msg) return false;
                const str = String(msg);
                return str.includes('ResizeObserver loop completed with undelivered notifications') ||
                       str.includes('ResizeObserver loop limit exceeded') ||
                       str.includes('ResizeObserver');
              };

              window.addEventListener('error', function(e) {
                if (isResizeObserverError(e.message) || isResizeObserverError(e.error?.message)) {
                  e.stopImmediatePropagation();
                  e.preventDefault();
                }
              }, true);

              window.onerror = function(msg, url, line, col, error) {
                if (isResizeObserverError(msg) || (error && isResizeObserverError(error.message))) {
                  return true;
                }
                const overlay = document.getElementById('error-overlay');
                const errMsg = document.getElementById('error-message');
                const errStack = document.getElementById('error-stack');
                if (overlay && errMsg) {
                  overlay.style.display = 'block';
                  errMsg.textContent = msg + ' (at line ' + line + ':' + col + ')';
                  if (error && error.stack && errStack) {
                    errStack.textContent = error.stack;
                  }
                }
                send('error', msg + ' (line ' + line + ')', error ? error.stack : undefined);
                return false;
              };

              window.addEventListener('unhandledrejection', function(event) {
                if (isResizeObserverError(event.reason?.message) || isResizeObserverError(String(event.reason))) {
                  event.stopImmediatePropagation();
                  event.preventDefault();
                  return;
                }
                send('error', 'Unhandled Promise Rejection: ' + (event.reason?.message || event.reason));
              });
            })();
          </script>

          <!-- Module Execution Loader -->
          <script type="module">
            import * as ReactModule from 'https://esm.sh/react@18.3.1?dev';
            import * as ReactDOMModule from 'https://esm.sh/react-dom@18.3.1?dev';
            import * as ReactDOMClientModule from 'https://esm.sh/react-dom@18.3.1/client?dev';
            import * as LucideIconsModule from 'https://esm.sh/lucide-react@0.475.0';
            import confettiModule from 'https://esm.sh/canvas-confetti@1.9.4';
            import { clsx as clsxModule } from 'https://esm.sh/clsx@2.1.1';
            import { twMerge as twMergeModule } from 'https://esm.sh/tailwind-merge@2.6.0';

            const React = ReactModule.default || ReactModule;
            Object.assign(React, ReactModule);
            window.React = React;
            window.ReactDOM = ReactDOMModule.default || ReactDOMModule;
            window.ReactDOMClient = ReactDOMClientModule;
            window.confetti = confettiModule;
            window.clsx = clsxModule;
            window.tailwindMerge = { twMerge: twMergeModule };

            // Safe Lucide icon proxy to prevent missing icon crashes
            const rawLucide = LucideIconsModule.default || LucideIconsModule;
            window.LucideIcons = new Proxy(rawLucide, {
              get(target, prop) {
                if (prop in target) return target[prop];
                if (typeof prop === 'string' && prop.length > 0 && prop[0] === prop[0].toUpperCase()) {
                  return function FallbackLucideIcon(props) {
                    return window.React.createElement('svg', {
                      xmlns: 'http://www.w3.org/2000/svg',
                      width: props?.size || props?.width || 20,
                      height: props?.size || props?.height || 20,
                      viewBox: '0 0 24 24',
                      fill: 'none',
                      stroke: 'currentColor',
                      strokeWidth: props?.strokeWidth || 2,
                      strokeLinecap: 'round',
                      strokeLinejoin: 'round',
                      className: props?.className,
                      style: props?.style
                    }, window.React.createElement('circle', { cx: '12', cy: '12', r: '9' }), window.React.createElement('path', { d: 'm9 12 2 2 4-4' }));
                  };
                }
                return target[prop];
              }
            });

            try {
              ${virtualBundleCode}

              // Load entry module
              const entryPath = ${JSON.stringify(entryFile.name)};
              const entryModule = __require__(entryPath);
              const Component = entryModule.default || entryModule.App || entryModule[Object.keys(entryModule)[0]];

              if (Component && typeof Component === 'function') {
                const rootContainer = document.getElementById('root');
                const root = (window.ReactDOMClient.createRoot || window.ReactDOM.createRoot)(rootContainer);
                root.render(window.React.createElement(Component));
                console.log('✨ [TRAVELER_DEV Sandbox] App mounted successfully.');
              } else {
                console.warn('⚠️ [TRAVELER_DEV Sandbox] Entry module did not export a valid React Component.');
              }
            } catch (runtimeErr) {
              console.error('❌ [TRAVELER_DEV Sandbox Runtime Error]:', runtimeErr);
              const overlay = document.getElementById('error-overlay');
              const errMsg = document.getElementById('error-message');
              const errStack = document.getElementById('error-stack');
              if (overlay && errMsg) {
                overlay.style.display = 'block';
                errMsg.textContent = runtimeErr.message || String(runtimeErr);
                if (errStack) errStack.textContent = runtimeErr.stack || '';
              }
            }
          </script>
        </body>
        </html>
      `;

      setIsBuilding(false);
      if (onCompilationEnd) onCompilationEnd(true);
      return htmlOutput;
    } catch (err: any) {
      setIsBuilding(false);
      setCompileError(err.message || 'Compilation failed');
      if (onCompilationEnd) onCompilationEnd(false, err.message);
      return `
        <!DOCTYPE html>
        <html>
        <body style="background:#090d16; color:#ef4444; font-family:monospace; padding:24px;">
          <h3>⚠️ Compilation Error</h3>
          <pre style="color:#fee2e2; white-space:pre-wrap;">${err.message}</pre>
        </body>
        </html>
      `;
    }
  }, [files, reloadTrigger]);

  const handleRefresh = () => {
    setReloadTrigger(prev => prev + 1);
  };

  const getViewportDimensions = () => {
    if (viewport === 'desktop') return { width: '100%', height: '100%', maxWidth: '100%' };
    if (viewport === 'tablet') {
      return orientation === 'portrait' 
        ? { width: '768px', height: '1024px', maxHeight: '100%' } 
        : { width: '1024px', height: '768px', maxHeight: '100%' };
    }
    if (viewport === 'mobile') {
      return orientation === 'portrait' 
        ? { width: '375px', height: '667px', maxHeight: '100%' } 
        : { width: '667px', height: '375px', maxHeight: '100%' };
    }
    return { width: '100%', height: '100%' };
  };

  const dims = getViewportDimensions();

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-200 border-l border-slate-800/80 overflow-hidden">
      {/* Sandbox Top Control Bar */}
      <div className="h-11 px-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0 select-none">
        {/* Left: Simulated Address Bar */}
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <button
            onClick={handleRefresh}
            title="Reload Preview (Ctrl+R)"
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-cyan-400 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isBuilding ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
          
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-md text-[11px] font-mono text-slate-400 flex-1 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span className="truncate">localhost:3000/preview</span>
          </div>
        </div>

        {/* Center: Device Viewport Switcher */}
        <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800">
          <button
            onClick={() => setViewport('responsive')}
            title="Responsive (Full)"
            className={`p-1 rounded text-xs transition ${
              viewport === 'responsive' ? 'bg-slate-800 text-cyan-400 shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setViewport('tablet')}
            title="Tablet View (768px)"
            className={`p-1 rounded text-xs transition ${
              viewport === 'tablet' ? 'bg-slate-800 text-cyan-400 shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Tablet className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setViewport('mobile')}
            title="Mobile View (375px)"
            className={`p-1 rounded text-xs transition ${
              viewport === 'mobile' ? 'bg-slate-800 text-cyan-400 shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
          </button>
          {(viewport === 'mobile' || viewport === 'tablet') && (
            <button
              onClick={() => setOrientation(prev => prev === 'portrait' ? 'landscape' : 'portrait')}
              title="Rotate Orientation"
              className="p-1 rounded text-slate-400 hover:text-cyan-400 ml-1 transition"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Right Actions: QR Code, Console Drawer Toggle, Popout */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowQrModal(true)}
            title="Preview on Mobile via QR Code"
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-cyan-400 transition"
          >
            <QrCode className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setShowConsole(!showConsole)}
            title="Toggle Preview Console Logs"
            className={`p-1.5 rounded-lg transition relative ${
              showConsole ? 'bg-slate-800 text-cyan-400' : 'hover:bg-slate-800 text-slate-400'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            {consoleLogs.length > 0 && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
            )}
          </button>

          <button
            onClick={() => {
              const blob = new Blob([compiledHtml], { type: 'text/html' });
              const url = URL.createObjectURL(blob);
              window.open(url, '_blank');
            }}
            title="Open Sandbox in New Window"
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-cyan-400 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Preview Container & iFrame */}
      <div className="flex-1 relative overflow-hidden flex items-center justify-center p-2 bg-slate-950/80">
        {compileError ? (
          <div className="p-6 max-w-lg bg-red-950/30 border border-red-800/80 rounded-2xl text-red-200">
            <div className="flex items-center gap-2 text-red-400 font-bold mb-2">
              <AlertTriangle className="w-5 h-5" /> Compilation Error
            </div>
            <p className="text-xs font-mono leading-relaxed mb-4 text-red-300">{compileError}</p>
            <button
              onClick={handleRefresh}
              className="px-3 py-1.5 bg-red-900/60 hover:bg-red-800 text-xs font-semibold rounded-lg border border-red-700 transition"
            >
              Retry Compile
            </button>
          </div>
        ) : (
          <div
            className={`transition-all duration-300 relative overflow-hidden ${
              viewport !== 'responsive' 
                ? 'shadow-2xl border-4 border-slate-800 rounded-3xl bg-slate-900' 
                : 'w-full h-full'
            }`}
            style={{
              width: dims.width,
              height: dims.height,
              maxWidth: dims.maxWidth,
              maxHeight: dims.maxHeight,
            }}
          >
            <iframe
              ref={iframeRef}
              srcDoc={compiledHtml}
              title="Dolor3v Live Sandbox"
              sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"
              className="w-full h-full border-0 block bg-slate-950"
            />
          </div>
        )}

        {/* Live Console Drawer */}
        {showConsole && (
          <div className="absolute bottom-0 inset-x-0 h-48 bg-slate-900/95 border-t border-slate-800 flex flex-col font-mono text-xs shadow-2xl backdrop-blur-md z-20">
            <div className="h-8 px-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-slate-400">
              <div className="flex items-center gap-2 font-semibold">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                <span>Sandbox Runtime Console ({consoleLogs.length})</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setConsoleLogs([])}
                  className="text-[10px] hover:text-slate-200 px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800"
                >
                  Clear
                </button>
                <button
                  onClick={() => setShowConsole(false)}
                  className="hover:text-slate-200 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex-1 p-2.5 overflow-y-auto space-y-1 text-[11px]">
              {consoleLogs.length === 0 ? (
                <div className="text-slate-600 text-center py-6">No console events captured yet.</div>
              ) : (
                consoleLogs.map((log) => (
                  <div 
                    key={log.id} 
                    className={`flex items-start gap-2 py-0.5 px-1.5 rounded ${
                      log.type === 'error' ? 'text-red-400 bg-red-950/20' : 
                      log.type === 'warn' ? 'text-amber-400 bg-amber-950/20' : 
                      'text-slate-300'
                    }`}
                  >
                    <span className="text-slate-600 text-[10px] shrink-0 font-sans">{log.timestamp}</span>
                    <span className="font-semibold uppercase text-[9px] px-1 rounded bg-slate-800 text-slate-400 shrink-0">
                      {log.type}
                    </span>
                    <span className="break-all whitespace-pre-wrap">{log.message}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* QR Code Modal for Mobile Testing */}
      {showQrModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 text-center shadow-2xl relative">
            <button
              onClick={() => setShowQrModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-bold text-white mb-1">Mobile Preview</h3>
            <p className="text-xs text-slate-400 mb-4">Scan with your smartphone camera to preview this sandbox in real-time.</p>
            
            {qrCodeDataUrl && (
              <div className="p-3 bg-white rounded-xl inline-block shadow-lg mb-4">
                <img src={qrCodeDataUrl} alt="Preview QR Code" className="w-48 h-48 block" />
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={window.location.href}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  setCopiedUrl(true);
                  setTimeout(() => setCopiedUrl(false), 2000);
                }}
                className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1"
              >
                {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedUrl ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
