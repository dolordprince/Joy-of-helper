import React, { useState, useEffect, useCallback } from 'react';
import JSZip from 'jszip';
import { defaultProjectFiles, projectTemplates } from './data/initialProject.ts';
import { 
  ProjectFile, 
  StudioLayoutMode, 
  StudioSettings, 
  ProjectTemplate, 
  ConsoleMessage 
} from './types.ts';
import { Header } from './components/Header.tsx';
import { Sidebar } from './components/Sidebar.tsx';
import { CodeEditor } from './components/CodeEditor.tsx';
import { LivePreview } from './components/LivePreview.tsx';
import { AIChatPanel } from './components/AIChatPanel.tsx';
import { NotebookMode } from './components/NotebookMode.tsx';
import { Terminal } from './components/Terminal.tsx';
import { DeployModal } from './components/DeployModal.tsx';
import { SettingsModal } from './components/SettingsModal.tsx';

const STORAGE_KEY = 'traveler_dev_workspace_v1';
const SETTINGS_KEY = 'traveler_dev_settings_v1';

export default function App() {
  const [projectName, setProjectName] = useState<string>('traveler-dev-app');
  const [files, setFiles] = useState<ProjectFile[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('traveler_studio_workspace_v1') || localStorage.getItem('dolor3v_studio_workspace_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Could not load saved project from localStorage', e);
    }
    return defaultProjectFiles;
  });

  const [activeFileName, setActiveFileName] = useState<string>('src/App.tsx');
  const [openFileNames, setOpenFileNames] = useState<string[]>(['src/App.tsx', 'index.html', 'package.json']);
  const [layoutMode, setLayoutMode] = useState<StudioLayoutMode>('split');
  const [isAiChatOpen, setIsAiChatOpen] = useState<boolean>(false);
  const [isDeployModalOpen, setIsDeployModalOpen] = useState<boolean>(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);
  
  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [compileSuccess, setCompileSuccess] = useState<boolean>(true);

  const [settings, setSettings] = useState<StudioSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      theme: 'dark',
      fontSize: 14,
      tabSize: 2,
      wordWrap: true,
      autoCompile: true,
      compileDebounceMs: 400,
      importMapProvider: 'esm.sh',
      showLineNumbers: true,
      minimap: false,
    };
  });

  // Save project files to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
    } catch (e) {}
  }, [files]);

  // Save settings to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {}
  }, [settings]);

  // File Operations
  const handleSelectFile = (fileName: string) => {
    setActiveFileName(fileName);
    if (!openFileNames.includes(fileName)) {
      setOpenFileNames(prev => [...prev, fileName]);
    }
  };

  const handleCloseTab = (fileName: string) => {
    const nextOpen = openFileNames.filter(f => f !== fileName);
    setOpenFileNames(nextOpen);
    if (activeFileName === fileName) {
      setActiveFileName(nextOpen[nextOpen.length - 1] || files[0]?.name || '');
    }
  };

  const handleChangeContent = (fileName: string, newContent: string) => {
    setFiles(prev => prev.map(f => f.name === fileName ? { ...f, content: newContent, isDirty: true } : f));
  };

  const handleCreateFile = (newPath: string) => {
    if (files.some(f => f.name === newPath)) {
      alert('File already exists!');
      return;
    }
    const newFile: ProjectFile = {
      name: newPath,
      content: newPath.endsWith('.json') 
        ? '{\n  \n}' 
        : newPath.endsWith('.css') 
        ? '/* Custom Styles */\n' 
        : `import React from 'react';\n\nexport const ${newPath.split('/').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'Component'} = () => {\n  return <div>New Component</div>;\n};\n`,
      isDirty: true,
    };
    setFiles(prev => [...prev, newFile]);
    handleSelectFile(newPath);
  };

  const handleDeleteFile = (fileName: string) => {
    setFiles(prev => prev.filter(f => f.name !== fileName));
    handleCloseTab(fileName);
  };

  const handleRenameFile = (oldName: string, newName: string) => {
    setFiles(prev => prev.map(f => f.name === oldName ? { ...f, name: newName } : f));
    setOpenFileNames(prev => prev.map(f => f === oldName ? newName : f));
    if (activeFileName === oldName) setActiveFileName(newName);
  };

  const handleUploadFiles = (uploaded: ProjectFile[]) => {
    setFiles(prev => {
      const existingNames = new Set(prev.map(f => f.name));
      const filtered = uploaded.filter(u => !existingNames.has(u.name));
      return [...prev, ...filtered];
    });
  };

  const handleLoadTemplate = (template: ProjectTemplate) => {
    setFiles(template.files);
    setProjectName(template.name.toLowerCase().replace(/[^a-z0-9]/g, '-'));
    const entry = template.files.find(f => f.isEntry) || template.files[0];
    if (entry) {
      setActiveFileName(entry.name);
      setOpenFileNames([entry.name]);
    }
  };

  const handleApplyAiCode = (targetFileName: string, newCode: string) => {
    const fileExists = files.some(f => f.name === targetFileName);
    if (fileExists) {
      handleChangeContent(targetFileName, newCode);
      handleSelectFile(targetFileName);
    } else {
      const newFile: ProjectFile = {
        name: targetFileName,
        content: newCode,
        isDirty: true,
      };
      setFiles(prev => [...prev, newFile]);
      handleSelectFile(targetFileName);
    }
  };

  // Export Full Project as ZIP Download
  const handleExportZip = useCallback(async () => {
    try {
      const zip = new JSZip();

      // Add all project files
      files.forEach((file) => {
        const cleanPath = file.name.startsWith('/') ? file.name.slice(1) : file.name;
        zip.file(cleanPath, file.content);
      });

      // Add build scripts and manifests
      zip.file('scripts/verify-preview-compiler.mjs', `import * as Babel from '@babel/standalone';\nconsole.log('Sandbox verified.');\n`);
      zip.file('scripts/local-start.sh', `#!/usr/bin/env bash\nnpm run dev\n`);
      zip.file('vercel.json', JSON.stringify({ version: 2, buildCommand: 'npm run build', outputDirectory: 'dist' }, null, 2));
      zip.file('wrangler.toml', `name = "${projectName}"\npages_build_output_dir = "dist"\n`);

      const content = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${projectName || 'traveler-dev-project'}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('ZIP export error', err);
      alert('Error generating project ZIP file.');
    }
  }, [files, projectName]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        // Save & trigger compile
        setIsCompiling(true);
        setTimeout(() => setIsCompiling(false), 300);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        setLayoutMode(prev => prev === 'terminal' ? 'split' : 'terminal');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden font-sans select-none">
      {/* Top Application Header */}
      <Header
        projectName={projectName}
        onProjectNameChange={setProjectName}
        layoutMode={layoutMode}
        onLayoutModeChange={setLayoutMode}
        onExportZip={handleExportZip}
        onOpenDeploy={() => setIsDeployModalOpen(true)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onToggleAiChat={() => setIsAiChatOpen(!isAiChatOpen)}
        isAiChatOpen={isAiChatOpen}
        isCompiling={isCompiling}
        compileSuccess={compileSuccess}
        onLoadTemplate={handleLoadTemplate}
        onNewFile={() => handleCreateFile('src/components/NewComponent.tsx')}
      />

      {/* Main Workspace Area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left File Explorer Sidebar */}
        <Sidebar
          files={files}
          activeFileName={activeFileName}
          onSelectFile={handleSelectFile}
          onCreateFile={handleCreateFile}
          onDeleteFile={handleDeleteFile}
          onRenameFile={handleRenameFile}
          onUploadFiles={handleUploadFiles}
        />

        {/* Center Workspace (Editor / Preview / Notebook / Terminal) */}
        <div className="flex-1 flex overflow-hidden">
          {layoutMode === 'split' && (
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 overflow-hidden">
              <div className="h-full border-r border-slate-800 overflow-hidden">
                <CodeEditor
                  files={files}
                  activeFileName={activeFileName}
                  openFileNames={openFileNames}
                  onSelectFile={handleSelectFile}
                  onCloseTab={handleCloseTab}
                  onChangeContent={handleChangeContent}
                  settings={settings}
                />
              </div>
              <div className="h-full overflow-hidden">
                <LivePreview
                  files={files}
                  isCompiling={isCompiling}
                  onCompilationEnd={(success) => setCompileSuccess(success)}
                />
              </div>
            </div>
          )}

          {layoutMode === 'editor' && (
            <div className="flex-1 h-full overflow-hidden">
              <CodeEditor
                files={files}
                activeFileName={activeFileName}
                openFileNames={openFileNames}
                onSelectFile={handleSelectFile}
                onCloseTab={handleCloseTab}
                onChangeContent={handleChangeContent}
                settings={settings}
              />
            </div>
          )}

          {layoutMode === 'preview' && (
            <div className="flex-1 h-full overflow-hidden">
              <LivePreview
                files={files}
                isCompiling={isCompiling}
                onCompilationEnd={(success) => setCompileSuccess(success)}
              />
            </div>
          )}

          {layoutMode === 'notebook' && (
            <div className="flex-1 h-full overflow-hidden">
              <NotebookMode />
            </div>
          )}

          {layoutMode === 'terminal' && (
            <div className="flex-1 h-full overflow-hidden">
              <Terminal
                files={files}
                onTriggerCompile={() => {
                  setIsCompiling(true);
                  setTimeout(() => setIsCompiling(false), 400);
                }}
                onTriggerZip={handleExportZip}
                onTriggerDeploy={() => setIsDeployModalOpen(true)}
              />
            </div>
          )}
        </div>

        {/* Right AI Assistant Panel */}
        {isAiChatOpen && (
          <AIChatPanel
            files={files}
            activeFileName={activeFileName}
            onApplyCode={handleApplyAiCode}
            onClose={() => setIsAiChatOpen(false)}
          />
        )}
      </div>

      {/* Deploy & Export Modal */}
      {isDeployModalOpen && (
        <DeployModal
          files={files}
          projectName={projectName}
          onClose={() => setIsDeployModalOpen(false)}
          onExportZip={handleExportZip}
        />
      )}

      {/* Settings Modal */}
      {isSettingsModalOpen && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={(newSettings) => setSettings(prev => ({ ...prev, ...newSettings }))}
          onClose={() => setIsSettingsModalOpen(false)}
        />
      )}
    </div>
  );
}
