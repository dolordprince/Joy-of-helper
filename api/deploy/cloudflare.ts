import { Request, Response } from 'express';

export async function handleCloudflareDeploy(req: Request, res: Response) {
  try {
    const { apiToken, accountId, projectName = 'dolor3v-app', files } = req.body;

    if (!apiToken || !accountId) {
      return res.status(400).json({ 
        error: 'Cloudflare API Token and Account ID are required.' 
      });
    }

    if (!files || !Array.isArray(files) || files.length === 0) {
      return res.status(400).json({ 
        error: 'Project files are required for deployment.' 
      });
    }

    const cleanProjectName = projectName.toLowerCase().replace(/[^a-z0-9-_]/g, '-');

    // 1. Check or Create Project
    const checkProjectRes = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects/${cleanProjectName}`,
      {
        headers: {
          'Authorization': `Bearer ${apiToken.trim()}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (checkProjectRes.status === 404) {
      // Create Pages project
      const createRes = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiToken.trim()}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: cleanProjectName,
            production_branch: 'main',
          }),
        }
      );

      const createData = await createRes.json();
      if (!createRes.ok) {
        return res.status(createRes.status).json({
          error: createData.errors?.[0]?.message || 'Failed to create Cloudflare Pages project',
          details: createData,
        });
      }
    }

    // 2. Create direct deployment
    const { FormData, Blob } = await import('formdata-node');
    const form = new FormData();
    
    const manifestObj: Record<string, string> = {};

    for (const f of files) {
      const sanitizedPath = f.name.startsWith('/') ? f.name : `/${f.name}`;
      const blob = new Blob([f.content], { type: 'text/plain;charset=utf-8' });
      form.append(sanitizedPath, blob as any, sanitizedPath);
      manifestObj[sanitizedPath] = 'file-hash';
    }

    form.append('manifest', JSON.stringify(manifestObj));

    const deployRes = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects/${cleanProjectName}/deployments`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiToken.trim()}`,
        },
        body: form as any,
      }
    );

    const deployData = await deployRes.json();

    if (!deployRes.ok) {
      return res.status(deployRes.status).json({
        error: deployData.errors?.[0]?.message || 'Cloudflare deployment failed',
        details: deployData,
      });
    }

    const deployUrl = deployData.result?.url || `https://${cleanProjectName}.pages.dev`;

    return res.json({
      success: true,
      id: deployData.result?.id,
      name: cleanProjectName,
      url: deployUrl,
      environment: deployData.result?.environment || 'production',
      createdAt: deployData.result?.created_on,
      message: `Successfully deployed to Cloudflare Pages at ${deployUrl}`,
    });
  } catch (error: any) {
    console.error('Cloudflare deploy error:', error);
    return res.status(500).json({ 
      error: error.message || 'Internal server error during Cloudflare deployment' 
    });
  }
}
