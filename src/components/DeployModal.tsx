import React, { useState } from 'react';
import { 
  CloudUpload, 
  Download, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  X, 
  Key, 
  Server, 
  Globe, 
  ShieldCheck,
  Copy,
  Check,
  QrCode
} from 'lucide-react';
import QRCode from 'qrcode';
import { ProjectFile, DeploymentState } from '../types.ts';

interface DeployModalProps {
  files: ProjectFile[];
  projectName: string;
  onClose: () => void;
  onExportZip: () => void;
}

export const DeployModal: React.FC<DeployModalProps> = ({
  files,
  projectName,
  onClose,
  onExportZip,
}) => {
  const [activeTab, setActiveTab] = useState<'vercel' | 'cloudflare' | 'zip'>('vercel');
  const [vercelToken, setVercelToken] = useState('');
  const [cfApiToken, setCfApiToken] = useState('');
  const [cfAccountId, setCfAccountId] = useState('');
  const [customProjectName, setCustomProjectName] = useState(projectName || 'traveler-dev-app');
  
  const [deployState, setDeployState] = useState<DeploymentState>({
    provider: 'vercel',
    status: 'idle',
    logs: [],
  });

  const [copiedUrl, setCopiedUrl] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);

  const handleVercelDeploy = async () => {
    if (!vercelToken.trim()) {
      alert('Please provide your Vercel API Token to deploy.');
      return;
    }

    setDeployState({
      provider: 'vercel',
      status: 'deploying',
      logs: [
        '[1/4] Validating project manifest & file graph...',
        `[2/4] Packaging ${files.length} project files for Vercel Edge...`,
        '[3/4] Authenticating with Vercel API v13...',
      ],
    });

    try {
      const res = await fetch('/api/deploy/vercel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: vercelToken.trim(),
          projectName: customProjectName,
          files,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Vercel deployment failed');
      }

      if (data.url) {
        QRCode.toDataURL(data.url).then(url => setQrCodeUrl(url)).catch(() => {});
      }

      setDeployState({
        provider: 'vercel',
        status: 'success',
        url: data.url,
        inspectorUrl: data.inspectorUrl,
        deployedAt: new Date().toLocaleTimeString(),
        logs: [
          ...deployState.logs,
          '[4/4] ✨ Deployment successfully verified and provisioned at edge!',
          `Ready State: ${data.readyState || 'READY'}`,
          `URL: ${data.url}`,
        ],
      });
    } catch (err: any) {
      setDeployState({
        provider: 'vercel',
        status: 'error',
        error: err.message || 'Deployment failed',
        logs: [...deployState.logs, `❌ Error: ${err.message}`],
      });
    }
  };

  const handleCloudflareDeploy = async () => {
    if (!cfApiToken.trim() || !cfAccountId.trim()) {
      alert('Please provide both Cloudflare API Token and Account ID.');
      return;
    }

    setDeployState({
      provider: 'cloudflare',
      status: 'deploying',
      logs: [
        '[1/4] Validating Cloudflare Pages configuration...',
        `[2/4] Direct uploading ${files.length} assets...`,
        '[3/4] Generating edge SSL certificate...',
      ],
    });

    try {
      const res = await fetch('/api/deploy/cloudflare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiToken: cfApiToken.trim(),
          accountId: cfAccountId.trim(),
          projectName: customProjectName,
          files,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Cloudflare deployment failed');
      }

      if (data.url) {
        QRCode.toDataURL(data.url).then(url => setQrCodeUrl(url)).catch(() => {});
      }

      setDeployState({
        provider: 'cloudflare',
        status: 'success',
        url: data.url,
        deployedAt: new Date().toLocaleTimeString(),
        logs: [
          ...deployState.logs,
          '[4/4] ✨ Cloudflare Pages deployment completed successfully!',
          `Production URL: ${data.url}`,
        ],
      });
    } catch (err: any) {
      setDeployState({
        provider: 'cloudflare',
        status: 'error',
        error: err.message || 'Cloudflare deployment failed',
        logs: [...deployState.logs, `❌ Error: ${err.message}`],
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col text-xs text-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="h-14 px-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white">
              <CloudUpload className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Deploy & Export Hub</h2>
              <p className="text-[11px] text-slate-400">Launch to production edge networks or export full verified ZIP</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="flex border-b border-slate-800 px-6 bg-slate-950/40">
          <button
            onClick={() => setActiveTab('vercel')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'vercel'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>▲ Vercel Edge</span>
          </button>
          <button
            onClick={() => setActiveTab('cloudflare')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'cloudflare'
                ? 'border-indigo-400 text-indigo-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>☁️ Cloudflare Pages</span>
          </button>
          <button
            onClick={() => setActiveTab('zip')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'zip'
                ? 'border-emerald-400 text-emerald-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Standalone ZIP</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Project Name Field */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Target Project Name</label>
            <input
              type="text"
              value={customProjectName}
              onChange={(e) => setCustomProjectName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          {activeTab === 'vercel' && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                    <Key className="w-3 h-3 text-cyan-400" /> Vercel API Token
                  </label>
                  <a
                    href="https://vercel.com/account/tokens"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] text-cyan-400 hover:underline flex items-center gap-1"
                  >
                    Get Token <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
                <input
                  type="password"
                  placeholder="Paste your Vercel personal access token..."
                  value={vercelToken}
                  onChange={(e) => setVercelToken(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <button
                onClick={handleVercelDeploy}
                disabled={deployState.status === 'deploying'}
                className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {deployState.status === 'deploying' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Deploying to Vercel...
                  </>
                ) : (
                  <>
                    <Globe className="w-4 h-4" /> Start Vercel Deployment
                  </>
                )}
              </button>
            </div>
          )}

          {activeTab === 'cloudflare' && (
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Cloudflare Account ID</label>
                <input
                  type="text"
                  placeholder="e.g. d783b92f029..."
                  value={cfAccountId}
                  onChange={(e) => setCfAccountId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                    <Key className="w-3 h-3 text-indigo-400" /> Cloudflare API Token (Pages Edit)
                  </label>
                  <a
                    href="https://dash.cloudflare.com/profile/api-tokens"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    Get Token <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
                <input
                  type="password"
                  placeholder="Paste Cloudflare API Token..."
                  value={cfApiToken}
                  onChange={(e) => setCfApiToken(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <button
                onClick={handleCloudflareDeploy}
                disabled={deployState.status === 'deploying'}
                className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {deployState.status === 'deploying' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Deploying to Cloudflare...
                  </>
                ) : (
                  <>
                    <Globe className="w-4 h-4" /> Start Cloudflare Deployment
                  </>
                )}
              </button>
            </div>
          )}

          {activeTab === 'zip' && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Full Standalone Project Archive</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Packages all {files.length} workspace files, build scripts, PWA manifest, and sandbox configs into a production ZIP file.
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  onExportZip();
                }}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg transition flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" /> Download Clean Fixed ZIP
              </button>
            </div>
          )}

          {/* Deployment Logs & Result */}
          {deployState.logs.length > 0 && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 font-mono text-[11px]">
              <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-slate-800">
                <span className="font-semibold text-slate-300">Deployment Pipeline Logs</span>
                {deployState.status === 'success' && (
                  <span className="text-emerald-400 flex items-center gap-1 font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Deployed
                  </span>
                )}
                {deployState.status === 'error' && (
                  <span className="text-red-400 flex items-center gap-1 font-bold">
                    <AlertCircle className="w-3.5 h-3.5" /> Failed
                  </span>
                )}
              </div>

              <div className="space-y-1 text-slate-400 max-h-32 overflow-y-auto">
                {deployState.logs.map((log, i) => (
                  <div key={i} className="leading-relaxed">{log}</div>
                ))}
              </div>

              {/* Live URL & QR Code */}
              {deployState.url && (
                <div className="pt-3 border-t border-slate-800 space-y-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={deployState.url}
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-cyan-300 font-bold"
                    />
                    <a
                      href={deployState.url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition"
                      title="Open Live URL"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(deployState.url!);
                        setCopiedUrl(true);
                        setTimeout(() => setCopiedUrl(false), 2000);
                      }}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-semibold flex items-center gap-1"
                    >
                      {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedUrl ? 'Copied' : 'Copy'}
                    </button>
                  </div>

                  {qrCodeUrl && (
                    <div className="flex items-center gap-4 p-3 bg-slate-900 rounded-xl border border-slate-800">
                      <img src={qrCodeUrl} alt="Deploy QR" className="w-20 h-20 rounded-lg bg-white p-1" />
                      <div className="text-[11px] text-slate-300 font-sans">
                        <div className="font-bold text-white mb-0.5">Mobile Live Test</div>
                        <p className="text-slate-400 text-[10px]">Scan with phone camera to test live deployed site.</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
