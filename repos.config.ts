/**
 * The repositories the index scans. Adding one is a single line here.
 * Draft list: confirm it in milestone M0 before the first full run.
 */
export interface IndexedRepo {
  /** GitHub "owner/name". */
  repo: string;
  /** Optional group shown as a filter on the leaderboard. */
  category?: 'framework' | 'tooling' | 'runtime' | 'ai' | 'app';
}

export const repos: IndexedRepo[] = [
  { repo: 'facebook/react', category: 'framework' },
  { repo: 'vitejs/vite', category: 'tooling' },
  { repo: 'vercel/next.js', category: 'framework' },
  { repo: 'vuejs/core', category: 'framework' },
  { repo: 'sveltejs/svelte', category: 'framework' },
  { repo: 'withastro/astro', category: 'framework' },
  { repo: 'tailwindlabs/tailwindcss', category: 'tooling' },
  { repo: 'microsoft/TypeScript', category: 'tooling' },
  { repo: 'nodejs/node', category: 'runtime' },
  { repo: 'denoland/deno', category: 'runtime' },
  { repo: 'oven-sh/bun', category: 'runtime' },
  { repo: 'expressjs/express', category: 'framework' },
  { repo: 'fastapi/fastapi', category: 'framework' },
  { repo: 'django/django', category: 'framework' },
  { repo: 'pallets/flask', category: 'framework' },
  { repo: 'n8n-io/n8n', category: 'app' },
  { repo: 'langchain-ai/langchain', category: 'ai' },
  { repo: 'ollama/ollama', category: 'ai' },
  { repo: 'supabase/supabase', category: 'app' },
  { repo: 'microsoft/vscode', category: 'app' },
];
