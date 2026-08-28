import React, { useState } from 'react';
import { 
  Sparkles, 
  Download, 
  CloudUpload, 
  Sliders, 
  Code2, 
  Eye, 
  Columns2, 
  BookOpen, 
  Terminal as TerminalIcon, 
  Play, 
  FolderPlus,
  CheckCircle2,
  AlertCircle,
  FileCode2,
  ChevronDown
} from 'lucide-react';
import { StudioLayoutMode, ProjectTemplate } from '../types.ts';
import { projectTemplates } from '../data/initialProject.ts';

interface HeaderProps {
  projectName: string;
  onProjectNameChange: (name: string) => void;
  layoutMode: StudioLayoutMode;
  onLayoutModeChange: (mode: StudioLayoutMode) => void;
  onExportZip: () => void;
  onOpenDeploy: () => void;
  onOpenSettings: () => void;
  onToggleAiChat: () => void;
  isAiChatOpen: boolean;
  isCompiling: boolean;
  compileSuccess: boolean;
  onLoadTemplate: (template: ProjectTemplate) => void;
  onNewFile: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  projectName,
  onProjectNameChange,
  layoutMode,
  onLayoutModeChange,
  onExportZip,
  onOpenDeploy,
  onOpenSettings,
  onToggleAiChat,
  isAiChatOpen,
  isCompiling,
  compileSuccess,
  onLoadTemplate,
  onNewFile,
}) => {
  const [showTemplatesDropdown, setShowTemplatesDropdown] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);

  return (
    <header className="h-13 bg-slate-900 border-b border-slate-800 px-4 flex items-center justify-between gap-3 select-none shrink-0 z-30">
      {/* Brand & Project Name */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="hidden sm:block">
            <span className="text-xs font-bold text-slate-200 tracking-wider">TRAVELER_</span>
            <span className="text-xs font-bold text-cyan-400">DEV</span>
          </div>
        </div>

        <div className="h-4 w-px bg-slate-800 mx-1 hidden sm:block"></div>

        {/* Project Name Editor */}
        <div className="flex items-center gap-2">
          {isEditingName ? (
            <input
              type="text"
              autoFocus
              value={projectName}
              onChange={(e) => onProjectNameChange(e.target.value)}
              onBlur={() => setIsEditingName(false)}
              onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
              className="bg-slate-950 border border-cyan-500/60 rounded px-2 py-0.5 text-xs text-white font-semibold focus:outline-none"
            />
          ) : (
            <button
              onClick={() => setIsEditingName(true)}
              title="Click to rename project"
              className="text-xs font-medium text-slate-300 hover:text-white px-2 py-1 rounded hover:bg-slate-800 transition truncate max-w-[150px] sm:max-w-[200px]"
            >
              {projectName}
            </button>
          )}

          {/* Status Badge */}
          <div className="flex items-center gap-1.5 px-2 py-0.5 bg-slate-950/60 rounded-full border border-slate-800 text-[10px]">
            {isCompiling ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                <span className="text-amber-400 font-mono">Compiling</span>
              </>
            ) : compileSuccess ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span className="text-emerald-400 font-mono">Live</span>
              </>
            ) : (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
                <span className="text-red-400 font-mono">Error</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Center: Layout Mode Switchers */}
      <div className="hidden md:flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800/80">
        <button
          onClick={() => onLayoutModeChange('split')}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition ${
            layoutMode === 'split' ? 'bg-slate-800 text-cyan-400 shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Split View (Editor + Live Preview)"
        >
          <Columns2 className="w-3.5 h-3.5" />
          <span>Split</span>
        </button>

        <button
          onClick={() => onLayoutModeChange('editor')}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition ${
            layoutMode === 'editor' ? 'bg-slate-800 text-cyan-400 shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Editor Focus"
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Editor</span>
        </button>

        <button
          onClick={() => onLayoutModeChange('preview')}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition ${
            layoutMode === 'preview' ? 'bg-slate-800 text-cyan-400 shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Live Preview Focus"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Preview</span>
        </button>

        <button
          onClick={() => onLayoutModeChange('notebook')}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition ${
            layoutMode === 'notebook' ? 'bg-slate-800 text-indigo-400 shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Interactive Notebook"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Notebook</span>
        </button>

        <button
          onClick={() => onLayoutModeChange('terminal')}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition ${
            layoutMode === 'terminal' ? 'bg-slate-800 text-emerald-400 shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Virtual Terminal"
        >
          <TerminalIcon className="w-3.5 h-3.5" />
          <span>Terminal</span>
        </button>
      </div>

      {/* Right: Actions (Template, AI, Export ZIP, Deploy, Settings) */}
      <div className="flex items-center gap-2">
        {/* Templates Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowTemplatesDropdown(!showTemplatesDropdown)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700/80 text-slate-300 rounded-lg text-xs font-medium border border-slate-700/60 transition"
          >
            <FileCode2 className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden lg:inline">Templates</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {showTemplatesDropdown && (
            <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-2 z-50">
              <div className="text-[10px] uppercase font-bold text-slate-500 px-2 py-1">Choose Starter</div>
              {projectTemplates.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    onLoadTemplate(t);
                    setShowTemplatesDropdown(false);
                  }}
                  className="w-full text-left p-2 rounded-lg hover:bg-slate-800 text-xs text-slate-200 hover:text-cyan-400 transition"
                >
                  <div className="font-semibold text-white">{t.name}</div>
                  <div className="text-[10px] text-slate-400 line-clamp-1">{t.description}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* AI Chat Button */}
        <button
          onClick={onToggleAiChat}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition shadow-sm ${
            isAiChatOpen 
              ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white' 
              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/60'
          }`}
          title="Toggle Gemini AI Coding Assistant"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
          <span className="hidden sm:inline">AI Engineer</span>
        </button>

        {/* Export ZIP Button */}
        <button
          onClick={onExportZip}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg text-xs font-semibold border border-slate-700/80 transition active:scale-95 shadow-sm"
          title="Download Complete Fixed Project ZIP"
        >
          <Download className="w-3.5 h-3.5 text-emerald-400" />
          <span>Export ZIP</span>
        </button>

        {/* Deploy Button */}
        <button
          onClick={onOpenDeploy}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-lg text-xs transition shadow-md shadow-cyan-500/20 active:scale-95"
          title="Deploy to Vercel or Cloudflare"
        >
          <CloudUpload className="w-3.5 h-3.5" />
          <span>Deploy</span>
        </button>

        {/* Settings Button */}
        <button
          onClick={onOpenSettings}
          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg border border-slate-700/60 transition"
          title="Studio Settings"
        >
          <Sliders className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
