import { Request, Response } from 'express';

interface VercelFile {
  file: string;
  data: string;
  encoding?: 'utf-8' | 'base64';
}

export async function handleVercelDeploy(req: Request, res: Response) {
  try {
    const { token, projectName = 'dolor3v-app', files } = req.body;

    if (!token) {
      return res.status(400).json({ 
        error: 'Vercel API Token is required. You can get one from vercel.com/account/tokens' 
      });
    }

    if (!files || !Array.isArray(files) || files.length === 0) {
      return res.status(400).json({ 
        error: 'Project files are required for deployment.' 
      });
    }

    // Format files for Vercel v13 deployments API
    const formattedFiles: VercelFile[] = files.map((f: { name: string; content: string }) => {
      // Clean path
      const filePath = f.name.startsWith('/') ? f.name.slice(1) : f.name;
      return {
        file: filePath,
        data: f.content,
        encoding: 'utf-8',
      };
    });

    // Call Vercel Deployments API
    const response = await fetch('https://api.vercel.com/v13/deployments', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: projectName.toLowerCase().replace(/[^a-z0-9-_]/g, '-'),
        files: formattedFiles,
        projectSettings: {
          framework: null,
          buildCommand: null,
          outputDirectory: null,
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || data.message || 'Vercel deployment failed',
        details: data,
      });
    }

    const deployUrl = data.url ? `https://${data.url}` : null;
    const inspectorUrl = data.inspectorUrl || (data.id ? `https://vercel.com/deployments/${data.id}` : null);

    return res.json({
      success: true,
      id: data.id,
      name: data.name,
      url: deployUrl,
      inspectorUrl,
      readyState: data.readyState || 'READY',
      createdAt: data.createdAt,
      message: `Successfully deployed to Vercel at ${deployUrl}`,
    });
  } catch (error: any) {
    console.error('Vercel deploy error:', error);
    return res.status(500).json({ 
      error: error.message || 'Internal server error during Vercel deployment' 
    });
  }
}
