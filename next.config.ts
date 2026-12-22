import type { NextConfig } from 'next';

const config: NextConfig = {
  // PGlite loads its WebAssembly from its own folder, so it must not be bundled.
  serverExternalPackages: ['@electric-sql/pglite'],
  // This repository keeps its own AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
