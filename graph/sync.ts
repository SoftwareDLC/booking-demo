// sdlc/ is this clone's private working copy of the graph, so Git ignores it. graph/ is the
// tracked copy. `load` starts a clone's local graph from it; `save` writes changes back.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const KINDS = ['nodes', 'edges'];
const count = (folder: string) =>
  existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith('.json')).length : 0;

function sdlc(...args: string[]) {
  try {
    return execFileSync('sdlc', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    console.error('The sdlc command is missing. Install it with: npm install -g @software-dlc/cli');
    process.exit(1);
  }
}

// Keys in one order, so a Git diff of graph/ shows only what changed.
const sorted = (_key: string, value: unknown) =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)))
    : value;

function copy(from: string, to: string) {
  for (const kind of KINDS) {
    rmSync(`${to}/${kind}`, { recursive: true, force: true });
    mkdirSync(`${to}/${kind}`, { recursive: true });
    for (const name of readdirSync(`${from}/${kind}`)) {
      const entity = JSON.parse(readFileSync(`${from}/${kind}/${name}`, 'utf8'));
      writeFileSync(`${to}/${kind}/${name}`, `${JSON.stringify(entity, sorted, 2)}\n`);
    }
  }
}

const action = process.argv[2];
if (action === 'load') {
  if (count('sdlc/nodes')) {
    console.log('This clone already has a local graph in sdlc/, so nothing was loaded.');
  } else {
    sdlc('workspace', 'init');
    copy('graph', 'sdlc');
    sdlc('workspace', 'commit', '--message', 'Load the graph from graph/');
    console.log(`Loaded ${count('sdlc/nodes')} nodes and ${count('sdlc/edges')} edges.`);
    console.log('Try: sdlc workspace find booking');
  }
} else if (action === 'save') {
  if (!count('sdlc/nodes')) {
    console.error('There is no local graph to save. Run npm run graph first.');
    process.exit(1);
  }
  copy('sdlc', 'graph');
  console.log(`Saved ${count('graph/nodes')} nodes and ${count('graph/edges')} edges to graph/.`);
} else {
  console.error('Usage: node graph/sync.ts load|save');
  process.exit(1);
}
