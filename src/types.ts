export interface ProjectFile {
  name: string;
  content: string;
  language?: string;
  isDirty?: boolean;
  isEntry?: boolean;
}

export type StudioLayoutMode = 'split' | 'editor' | 'preview' | 'notebook' | 'terminal';

export type DeviceViewport = 'desktop' | 'tablet' | 'mobile' | 'responsive';

export interface ConsoleMessage {
  id: string;
  type: 'log' | 'warn' | 'error' | 'info' | 'system';
  message: string;
  timestamp: string;
  stack?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  suggestedFiles?: Array<{ name: string; content: string; description?: string }>;
}

export interface NotebookCell {
  id: string;
  type: 'code' | 'markdown';
  content: string;
  output?: string;
  error?: string;
  isRunning?: boolean;
  executionTime?: number;
  lastExecuted?: string;
}

export interface DeploymentState {
  provider: 'vercel' | 'cloudflare';
  status: 'idle' | 'deploying' | 'success' | 'error';
  url?: string;
  inspectorUrl?: string;
  error?: string;
  logs: string[];
  deployedAt?: string;
}

export interface StudioSettings {
  theme: 'dark' | 'synthwave' | 'dracula' | 'slate';
  fontSize: number;
  tabSize: number;
  wordWrap: boolean;
  autoCompile: boolean;
  compileDebounceMs: number;
  importMapProvider: 'esm.sh' | 'jspm.org' | 'unpkg';
  showLineNumbers: boolean;
  minimap: boolean;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  iconName: string;
  files: ProjectFile[];
}
