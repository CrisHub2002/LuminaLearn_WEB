import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const projectDirectory = join(scriptDirectory, '..', '..');
const apiBaseUrl = (process.env.LUMINA_API_URL ?? 'http://localhost:8080').replace(/\/+$/, '');
const specUrl = `${apiBaseUrl}/v3/api-docs`;
const cacheDirectory = join(projectDirectory, 'docs', 'openapi');
const cachePath = join(cacheDirectory, 'luminalearn.json');

async function refreshSpecCache() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);

  try {
    const response = await fetch(specUrl, { signal: controller.signal });
    if (!response.ok) {
      return;
    }

    const spec = await response.json();
    if (!spec || typeof spec !== 'object' || !spec.openapi || !spec.paths) {
      return;
    }

    mkdirSync(cacheDirectory, { recursive: true });
    writeFileSync(cachePath, `${JSON.stringify(spec, null, 2)}\n`, 'utf8');
  } catch {
    // Si el backend está apagado se usa el último spec cacheado.
  } finally {
    clearTimeout(timeout);
  }
}

function quoteArgument(value) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

async function main() {
  await refreshSpecCache();

  if (!existsSync(cachePath)) {
    process.stderr.write(
      `[openapi-mcp] No se pudo cargar ${specUrl} y no existe el cache ${cachePath}.\n`,
    );
    process.exit(1);
  }

  const args = [
    '-y',
    '@ivotoby/openapi-mcp-server',
    '--transport',
    'stdio',
    '--openapi-spec',
    cachePath,
    '--api-base-url',
    apiBaseUrl,
    '--tools',
    'dynamic',
  ];

  const isWindows = process.platform === 'win32';
  const child = isWindows
    ? spawn(process.env.ComSpec ?? 'cmd.exe', ['/d', '/s', '/c', `npx ${args.map(quoteArgument).join(' ')}`], {
        stdio: 'inherit',
        windowsHide: true,
        windowsVerbatimArguments: true,
      })
    : spawn('npx', args, {
        stdio: 'inherit',
        windowsHide: true,
      });

  child.on('error', (error) => {
    process.stderr.write(`[openapi-mcp] No se pudo iniciar el servidor: ${error.message}\n`);
    process.exit(1);
  });

  child.on('exit', (code) => process.exit(code ?? 1));

  process.on('SIGINT', () => child.kill('SIGINT'));
  process.on('SIGTERM', () => child.kill('SIGTERM'));
}

main();
