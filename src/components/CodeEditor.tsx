import React, { useState, useEffect } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import { 
  FileCode, 
  X, 
  Copy, 
  Check, 
  Download, 
  Code2, 
  Sparkles,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { ProjectFile, StudioSettings } from '../types.ts';

interface CodeEditorProps {
  files: ProjectFile[];
  activeFileName: string;
  openFileNames: string[];
  onSelectFile: (fileName: string) => void;
  onCloseTab: (fileName: string) => void;
  onChangeContent: (fileName: string, newContent: string) => void;
  settings: StudioSettings;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  files,
  activeFileName,
  openFileNames,
  onSelectFile,
  onCloseTab,
  onChangeContent,
  settings,
}) => {
  const [copied, setCopied] = useState(false);
  const activeFile = files.find(f => f.name === activeFileName) || files[0];

  const getLanguage = (name: string): string => {
    if (name.endsWith('.tsx') || name.endsWith('.ts')) return 'typescript';
    if (name.endsWith('.jsx') || name.endsWith('.js')) return 'javascript';
    if (name.endsWith('.json')) return 'json';
    if (name.endsWith('.css')) return 'css';
    if (name.endsWith('.html')) return 'html';
    if (name.endsWith('.md')) return 'markdown';
    return 'plaintext';
  };

  const handleCopy = () => {
    if (activeFile) {
      navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadActive = () => {
    if (!activeFile) return;
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.name.split('/').pop() || 'file.txt';
    a.click();
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-200 overflow-hidden">
      {/* Editor Tabs Bar */}
      <div className="h-10 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-2 gap-2 overflow-x-auto shrink-0 select-none">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar flex-1">
          {openFileNames.map((fileName) => {
            const isActive = fileName === activeFileName;
            const fileObj = files.find(f => f.name === fileName);
            const shortName = fileName.split('/').pop() || fileName;

            return (
              <div
                key={fileName}
                onClick={() => onSelectFile(fileName)}
                className={`group flex items-center gap-2 px-3 py-1.5 rounded-t-lg text-xs font-mono cursor-pointer transition border-t-2 ${
                  isActive
                    ? 'bg-slate-950 border-cyan-400 text-cyan-300 font-semibold'
                    : 'bg-slate-900/60 border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <span className="truncate max-w-[130px]">{shortName}</span>
                {fileObj?.isDirty && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                )}
                {openFileNames.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onCloseTab(fileName);
                    }}
                    className="opacity-0 group-hover:opacity-100 hover:text-red-400 rounded p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Tab Right Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={handleCopy}
            title="Copy File Content"
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-400 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={handleDownloadActive}
            title="Download File"
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-400 transition"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Editor Body */}
      <div className="flex-1 relative overflow-hidden bg-slate-950">
        {activeFile ? (
          <Editor
            height="100%"
            path={activeFile.name}
            language={getLanguage(activeFile.name)}
            value={activeFile.content}
            theme={settings.theme === 'dracula' || settings.theme === 'synthwave' ? 'vs-dark' : 'vs-dark'}
            onChange={(val) => {
              onChangeContent(activeFile.name, val || '');
            }}
            options={{
              fontSize: settings.fontSize || 14,
              tabSize: settings.tabSize || 2,
              wordWrap: settings.wordWrap ? 'on' : 'off',
              minimap: { enabled: settings.minimap },
              lineNumbers: settings.showLineNumbers ? 'on' : 'off',
              automaticLayout: true,
              scrollBeyondLastLine: false,
              padding: { top: 12, bottom: 12 },
              fontFamily: "'Fira Code', monospace, Consolas, 'Courier New'",
              fontLigatures: true,
              cursorBlinking: 'smooth',
              smoothScrolling: true,
              renderLineHighlight: 'all',
            }}
            loading={
              <div className="flex items-center justify-center h-full text-xs font-mono text-slate-500">
                Loading Monaco Engine...
              </div>
            }
          />
        ) : (
          <div className="flex items-center justify-center h-full text-slate-600 text-xs">
            No active file selected.
          </div>
        )}
      </div>

      {/* Editor Status Bar */}
      <div className="h-6 px-3 bg-slate-900 border-t border-slate-800/80 text-[11px] font-mono text-slate-500 flex items-center justify-between select-none">
        <div className="flex items-center gap-3">
          <span>{activeFile?.name || ''}</span>
          <span>{getLanguage(activeFile?.name || '')}</span>
        </div>
        <div className="flex items-center gap-3">
          <span>UTF-8</span>
          <span>Spaces: {settings.tabSize || 2}</span>
          <span>{activeFile?.content.split('\n').length || 0} lines</span>
        </div>
      </div>
    </div>
  );
};
