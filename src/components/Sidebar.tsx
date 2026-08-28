import React, { useState } from 'react';
import { 
  FileCode, 
  FileJson, 
  FileText, 
  FileSpreadsheet, 
  Plus, 
  Trash2, 
  Edit3, 
  Upload, 
  Search, 
  FolderTree,
  Code,
  File,
  Check,
  X
} from 'lucide-react';
import { ProjectFile } from '../types.ts';

interface SidebarProps {
  files: ProjectFile[];
  activeFileName: string;
  onSelectFile: (fileName: string) => void;
  onCreateFile: (fileName: string) => void;
  onDeleteFile: (fileName: string) => void;
  onRenameFile: (oldName: string, newName: string) => void;
  onUploadFiles: (uploadedFiles: ProjectFile[]) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  files,
  activeFileName,
  onSelectFile,
  onCreateFile,
  onDeleteFile,
  onRenameFile,
  onUploadFiles,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreatingFile, setIsCreatingFile] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [renamingFileName, setRenamingFileName] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const getFileIcon = (name: string) => {
    if (name.endsWith('.tsx') || name.endsWith('.jsx')) return <FileCode className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
    if (name.endsWith('.ts') || name.endsWith('.js')) return <Code className="w-3.5 h-3.5 text-blue-400 shrink-0" />;
    if (name.endsWith('.json')) return <FileJson className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
    if (name.endsWith('.css')) return <FileSpreadsheet className="w-3.5 h-3.5 text-pink-400 shrink-0" />;
    if (name.endsWith('.html')) return <FileText className="w-3.5 h-3.5 text-orange-400 shrink-0" />;
    if (name.endsWith('.md')) return <FileText className="w-3.5 h-3.5 text-purple-400 shrink-0" />;
    return <File className="w-3.5 h-3.5 text-slate-400 shrink-0" />;
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) return;
    let formatted = newFileName.trim();
    if (!formatted.includes('.')) formatted += '.tsx';
    onCreateFile(formatted);
    setNewFileName('');
    setIsCreatingFile(false);
  };

  const handleRenameSubmit = (oldName: string) => {
    if (renameValue.trim() && renameValue.trim() !== oldName) {
      onRenameFile(oldName, renameValue.trim());
    }
    setRenamingFileName(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploaded = e.target.files;
    if (!uploaded || uploaded.length === 0) return;

    const promises: Promise<ProjectFile>[] = [];

    Array.from(uploaded).forEach((file) => {
      promises.push(
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (event) => {
            resolve({
              name: file.name,
              content: event.target?.result as string,
              language: file.name.endsWith('.json') ? 'json' : 'typescript',
            });
          };
          reader.readAsText(file);
        })
      );
    });

    Promise.all(promises).then((newFiles) => {
      onUploadFiles(newFiles);
    });
  };

  const filteredFiles = files.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const totalLines = files.reduce((acc, f) => acc + (f.content ? f.content.split('\n').length : 0), 0);
  const totalBytes = files.reduce((acc, f) => acc + (f.content ? f.content.length : 0), 0);

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-800/80 flex flex-col h-full select-none text-xs">
      {/* File Explorer Header */}
      <div className="h-11 px-3 border-b border-slate-800/80 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 font-semibold text-slate-300">
          <FolderTree className="w-4 h-4 text-cyan-400" />
          <span>Explorer</span>
        </div>

        <div className="flex items-center gap-1">
          <label 
            title="Upload Files"
            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-400 cursor-pointer transition"
          >
            <Upload className="w-3.5 h-3.5" />
            <input type="file" multiple className="hidden" onChange={handleFileUpload} />
          </label>
          <button
            onClick={() => setIsCreatingFile(true)}
            title="New File"
            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-400 transition"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-2 border-b border-slate-800/60">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-500" />
          <input
            type="text"
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-2.5 py-1 text-xs text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-slate-700"
          />
        </div>
      </div>

      {/* New File Inline Form */}
      {isCreatingFile && (
        <form onSubmit={handleCreateSubmit} className="p-2 bg-slate-900 border-b border-slate-800">
          <div className="text-[10px] text-cyan-400 font-semibold mb-1">New File Path:</div>
          <div className="flex items-center gap-1">
            <input
              type="text"
              autoFocus
              placeholder="e.g. src/components/Button.tsx"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              className="flex-1 bg-slate-950 border border-cyan-500/60 rounded px-2 py-1 text-xs text-white focus:outline-none"
            />
            <button type="submit" className="p-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded">
              <Check className="w-3 h-3" />
            </button>
            <button 
              type="button" 
              onClick={() => setIsCreatingFile(false)} 
              className="p-1 bg-slate-800 text-slate-400 hover:text-white rounded"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </form>
      )}

      {/* File List */}
      <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
        {filteredFiles.map((file) => {
          const isActive = file.name === activeFileName;
          const isRenaming = renamingFileName === file.name;

          return (
            <div
              key={file.name}
              className={`group flex items-center justify-between px-2 py-1.5 rounded-lg cursor-pointer transition ${
                isActive 
                  ? 'bg-slate-800 text-cyan-300 font-semibold' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
              onClick={() => onSelectFile(file.name)}
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                {getFileIcon(file.name)}
                {isRenaming ? (
                  <input
                    type="text"
                    autoFocus
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleRenameSubmit(file.name);
                      if (e.key === 'Escape') setRenamingFileName(null);
                    }}
                    onBlur={() => handleRenameSubmit(file.name)}
                    className="bg-slate-950 border border-cyan-500 rounded px-1 text-xs text-white w-full"
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <span className="truncate text-xs font-mono">{file.name}</span>
                )}
              </div>

              {/* Hover Actions */}
              {!isRenaming && (
                <div className="hidden group-hover:flex items-center gap-1 ml-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setRenamingFileName(file.name);
                      setRenameValue(file.name);
                    }}
                    title="Rename"
                    className="p-1 hover:text-cyan-400 rounded"
                  >
                    <Edit3 className="w-3 h-3" />
                  </button>
                  {files.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Delete ${file.name}?`)) {
                          onDeleteFile(file.name);
                        }
                      }}
                      title="Delete"
                      className="p-1 hover:text-red-400 rounded"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Project Statistics Footer */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-900/50 text-[11px] text-slate-500 font-mono flex items-center justify-between">
        <div>{files.length} files</div>
        <div>{totalLines} lines</div>
        <div>{(totalBytes / 1024).toFixed(1)} KB</div>
      </div>
    </aside>
  );
};
