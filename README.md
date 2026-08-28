# TRAVELER_DEV

Production-ready Web AI IDE, Live Preview Sandbox, Interactive Notebook, Multi-Cloud Deployer, and AI Coding Studio.

## Features

- ⚡ **Rebuilt Sandbox Preview Compiler**: Sandboxed iframe with in-browser Babel 8 TSX/JSX transpilation, Tailwind CSS injection, and dynamic ESM package import map resolution.
- 📱 **Progressive Web App (PWA)**: Complete Web App Manifest with icons, shortcuts, standalone launcher, and mobile preview QR code generator.
- 🚀 **Multi-Cloud Deployment**:
  - **Vercel Edge**: Direct deployment via Vercel REST API v13.
  - **Cloudflare Pages**: Direct upload deployment via Cloudflare API.
  - **Verified Standalone ZIP Export**: Instant download of the full project bundle.
- 🧠 **AI Engineer Assistant**: Server-side Gemini 3.7 Flash integration with streaming code analysis, context-aware bug fixes, and "Apply Code" direct actions.
- 📓 **Interactive Execution Notebook**: Multi-cell TypeScript/JavaScript runtime with performance benchmarking and Markdown documentation.
- 💻 **Virtual Terminal Shell**: Built-in command runner with support for `npm run build`, `npm run dev`, `cat`, `ls`, `tree`, `zip`, and `deploy`.

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

## Production Build & Start

```bash
# Run compiler verification and build
npm run build

# Start production server
npm start
```
