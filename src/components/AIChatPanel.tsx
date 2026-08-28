import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  Check, 
  Copy, 
  Zap, 
  Wrench, 
  Bug, 
  RefreshCw, 
  Trash2, 
  Code2, 
  CheckCircle2, 
  X,
  FileCode
} from 'lucide-react';
import { ProjectFile, ChatMessage } from '../types.ts';

interface AIChatPanelProps {
  files: ProjectFile[];
  activeFileName: string;
  onApplyCode: (fileName: string, code: string) => void;
  onClose: () => void;
}

export const AIChatPanel: React.FC<AIChatPanelProps> = ({
  files,
  activeFileName,
  onApplyCode,
  onClose,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `👋 Hello! I am your **TRAVELER_DEV AI Engineer**, powered by Gemini 3.7. 
I have full context of your project files and active file (\`${activeFileName}\`).

What would you like to build, fix, or enhance today?`,
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [appliedIndex, setAppliedIndex] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (customText?: string) => {
    const textToSend = customText || input;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substring(2, 9),
      role: 'user',
      content: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          currentFiles: files,
          activeFileName,
          userInstruction: textToSend,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to get response from Gemini.');
      }

      const assistantMsg: ChatMessage = {
        id: Math.random().toString(36).substring(2, 9),
        role: 'assistant',
        content: data.text || 'Done.',
        timestamp: new Date().toLocaleTimeString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: Math.random().toString(36).substring(2, 9),
          role: 'system',
          content: `⚠️ Error: ${err.message || 'Could not communicate with AI backend.'}`,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper to extract code blocks from markdown
  const extractFirstCodeBlock = (content: string): { code: string; targetFile: string } | null => {
    const match = content.match(/```(?:[a-zA-Z0-9_-]+)?(?::([^\n]+))?\n([\s\S]*?)```/);
    if (match) {
      const specifiedFile = match[1]?.trim() || activeFileName;
      const code = match[2];
      return { code, targetFile: specifiedFile };
    }
    return null;
  };

  const quickPrompts = [
    { label: '✨ Add Stats Card', prompt: 'Add a new reactive analytics chart card to the App component.' },
    { label: '🐞 Debug Errors', prompt: 'Analyze the current files for any syntax, rendering or TypeScript errors and fix them.' },
    { label: '🎨 Enhance Tailwind UI', prompt: 'Elevate the visual design with clean Tailwind gradients, glassmorphism cards, and smooth hover effects.' },
    { label: '⚡ Optimize Performance', prompt: 'Refactor and optimize the active file for faster rendering and clean component structure.' },
  ];

  return (
    <div className="w-80 md:w-96 bg-slate-900 border-l border-slate-800 flex flex-col h-full select-none text-xs shadow-2xl z-20 shrink-0">
      {/* AI Panel Header */}
      <div className="h-11 px-3 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-950/80">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-md bg-gradient-to-tr from-cyan-500 to-indigo-500 text-white">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="font-bold text-slate-200 text-xs">TRAVELER_DEV AI Copilot</div>
            <div className="text-[10px] text-cyan-400 font-mono">Gemini 3.7 Flash Engine</div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setMessages([messages[0]])}
            title="Clear Chat"
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onClose}
            title="Close Panel"
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4 select-text">
        {messages.map((msg, index) => {
          const codeInfo = msg.role === 'assistant' ? extractFirstCodeBlock(msg.content) : null;

          return (
            <div
              key={msg.id}
              className={`flex flex-col gap-1.5 ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
                {msg.role === 'assistant' && <Bot className="w-3 h-3 text-cyan-400" />}
                {msg.role === 'user' && <User className="w-3 h-3 text-indigo-400" />}
                <span>{msg.role === 'user' ? 'You' : msg.role === 'assistant' ? 'TRAVELER_DEV AI' : 'System'}</span>
                <span>• {msg.timestamp}</span>
              </div>

              <div
                className={`p-3 rounded-2xl max-w-[95%] leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-tr from-cyan-600 to-indigo-600 text-white rounded-br-none shadow-md'
                    : msg.role === 'system'
                    ? 'bg-red-950/60 border border-red-800/80 text-red-200 rounded-bl-none font-mono text-[11px]'
                    : 'bg-slate-950 border border-slate-800/80 text-slate-200 rounded-bl-none shadow-sm'
                }`}
              >
                <div className="markdown-body prose prose-invert prose-xs max-w-none">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>

                {/* Apply Code to Active File Action Button */}
                {codeInfo && (
                  <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
                    <div className="text-[10px] font-mono text-cyan-400 truncate flex items-center gap-1">
                      <FileCode className="w-3 h-3" /> {codeInfo.targetFile}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(codeInfo.code);
                          setCopiedIndex(msg.id);
                          setTimeout(() => setCopiedIndex(null), 2000);
                        }}
                        className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] font-semibold rounded flex items-center gap-1 border border-slate-700"
                      >
                        {copiedIndex === msg.id ? <Check className="w-2.5 h-2.5 text-emerald-400" /> : <Copy className="w-2.5 h-2.5" />}
                        {copiedIndex === msg.id ? 'Copied' : 'Copy'}
                      </button>

                      <button
                        onClick={() => {
                          onApplyCode(codeInfo.targetFile, codeInfo.code);
                          setAppliedIndex(msg.id);
                          setTimeout(() => setAppliedIndex(null), 2500);
                        }}
                        className="px-2.5 py-1 bg-cyan-600 hover:bg-cyan-500 text-white text-[10px] font-bold rounded flex items-center gap-1 shadow-sm transition"
                      >
                        {appliedIndex === msg.id ? (
                          <>
                            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-300" /> Applied!
                          </>
                        ) : (
                          <>
                            <Zap className="w-2.5 h-2.5" /> Apply Code
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono p-2 bg-slate-950/60 rounded-xl border border-slate-800 animate-pulse">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            <span>AI Engineer is thinking & architecting solution...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      <div className="p-2 border-t border-slate-800 bg-slate-950/60 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(qp.prompt)}
            className="px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-cyan-300 text-[10px] whitespace-nowrap border border-slate-700/60 transition"
          >
            {qp.label}
          </button>
        ))}
      </div>

      {/* Message Input Box */}
      <div className="p-3 border-t border-slate-800 bg-slate-950">
        <div className="relative flex items-center">
          <textarea
            rows={2}
            placeholder={`Ask AI to edit ${activeFileName}...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-3 pr-10 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/60 resize-none font-sans"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 p-1.5 bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white rounded-lg hover:opacity-90 disabled:opacity-40 transition shadow-sm"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="text-[10px] text-slate-500 mt-1 flex items-center justify-between">
          <span>Shift+Enter for new line</span>
          <span className="font-mono text-cyan-500/80">Active: {activeFileName.split('/').pop()}</span>
        </div>
      </div>
    </div>
  );
};
