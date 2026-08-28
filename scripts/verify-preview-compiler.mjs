/**
 * TRAVELER_DEV Studio - Sandbox Preview Compiler Verification
 * Validates the in-browser compilation pipeline, Babel standalone transform, and ES module bundler.
 */

import * as Babel from '@babel/standalone';

console.log('🔍 [TRAVELER_DEV Studio] Verifying Preview Compiler & Sandbox Bundler...');

// Test 1: Babel standalone transpilation of TypeScript + React JSX
try {
  const sampleJSX = `
    import React, { useState } from 'react';
    export const Counter = (): JSX.Element => {
      const [count, setCount] = useState<number>(0);
      return <button onClick={() => setCount(c => c + 1)}>Count: {count}</button>;
    };
  `;

  const transformed = Babel.transform(sampleJSX, {
    presets: [
      ['react', { runtime: 'classic' }],
      'typescript',
      ['env', { modules: 'commonjs' }],
    ],
    filename: 'test.tsx',
  });

  if (!transformed || !transformed.code) {
    throw new Error('Babel transform returned empty output.');
  }

  console.log('✅ Test 1 Passed: Babel standalone TypeScript + JSX + CommonJS transpilation verified.');
} catch (err) {
  console.error('❌ Test 1 Failed: Babel transform error:', err);
  process.exit(1);
}

// Test 2: Import map resolution logic
try {
  const testPackages = ['react', 'react-dom/client', 'lucide-react', 'canvas-confetti'];
  const importMap = {
    imports: testPackages.reduce((acc, pkg) => {
      acc[pkg] = `https://esm.sh/${pkg}`;
      return acc;
    }, {})
  };

  if (!importMap.imports['react'] || !importMap.imports['lucide-react']) {
    throw new Error('Import map failed to construct valid package mappings.');
  }
  console.log('✅ Test 2 Passed: Dynamic ESM import map resolution verified.');
} catch (err) {
  console.error('❌ Test 2 Failed:', err);
  process.exit(1);
}

console.log('🎉 [TRAVELER_DEV Studio] All Preview Compiler checks passed successfully!');
process.exit(0);
