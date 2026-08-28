import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import JSZip from 'jszip';
import { handleVercelDeploy } from './api/deploy/vercel.ts';
import { handleCloudflareDeploy } from './api/deploy/cloudflare.ts';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Lazy initialize Gemini client
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '1.0.0',
    name: 'TRAVELER_DEV',
    geminiConfigured: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString(),
  });
});

// Gemini AI Chat & Code Assistance
app.post('/api/gemini/chat', async (req, res) => {
  try {
    const { messages, currentFiles, activeFileName, userInstruction } = req.body;

    const ai = getGeminiClient();

    // Prepare system instructions and files context
    const filesContext = (currentFiles || [])
      .map((f: { name: string; content: string }) => `--- FILE: ${f.name} ---\n${f.content}\n--- END FILE ---`)
      .join('\n\n');

    const systemInstruction = `You are the lead AI Engineer and Senior Architect in TRAVELER_DEV.
You help the user write, debug, refactor, optimize, and generate pristine, production-ready code for their sandbox project.

Active file being edited: ${activeFileName || 'None'}

Current Project Files:
${filesContext}

Instructions:
1. Provide direct, production-grade TypeScript / React / Tailwind / HTML / CSS code. No placeholders, no TODOs, no pseudo-code, no mocks.
2. If you generate or modify code for a specific file, provide the code within standard markdown code blocks, and specify the filename in the header or in the format:
\`\`\`typescript:src/components/MyComponent.tsx
// complete code here
\`\`\`
3. Always explain briefly what was improved or built.
4. When writing React components, ensure full typing, graceful event handling, responsive layout with Tailwind CSS, and zero missing imports.`;

    const chat = ai.chats.create({
      model: 'gemini-3.7-flash',
      config: {
        systemInstruction,
        temperature: 0.2,
      },
    });

    const promptText = userInstruction || (messages && messages[messages.length - 1]?.content) || 'Review the project code and provide recommendations.';

    const response = await chat.sendMessage({
      message: promptText,
    });

    return res.json({
      text: response.text,
      status: 'success',
    });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    return res.status(500).json({
      error: error.message || 'Error communicating with Gemini AI API.',
    });
  }
});

// Gemini Direct Code Generation
app.post('/api/gemini/generate', async (req, res) => {
  try {
    const { prompt, model = 'gemini-3.7-flash' } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return res.json({
      text: response.text,
      status: 'success',
    });
  } catch (error: any) {
    console.error('Gemini Generate Error:', error);
    return res.status(500).json({
      error: error.message || 'Error generating content with Gemini.',
    });
  }
});

// Multi-cloud Deployment endpoints
app.post('/api/deploy/vercel', handleVercelDeploy);
app.post('/api/deploy/cloudflare', handleCloudflareDeploy);

// Server-side ZIP Generator & Downloader endpoint
app.post('/api/export-zip', async (req, res) => {
  try {
    const { files, projectName = 'traveler-dev-project' } = req.body;
    if (!files || !Array.isArray(files)) {
      return res.status(400).json({ error: 'Files array is required' });
    }

    const zip = new JSZip();

    for (const f of files) {
      const cleanPath = f.name.startsWith('/') ? f.name.slice(1) : f.name;
      zip.file(cleanPath, f.content || '');
    }

    const buffer = await zip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
      compressionOptions: { level: 9 },
    });

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${projectName}.zip"`);
    return res.send(buffer);
  } catch (error: any) {
    console.error('Export ZIP error:', error);
    return res.status(500).json({ error: error.message || 'Failed to export zip file' });
  }
});

// Start Server with Vite Middleware in Dev or Static Serving in Prod
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[TRAVELER_DEV Studio] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
