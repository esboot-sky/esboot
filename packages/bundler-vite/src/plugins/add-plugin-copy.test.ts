import type { ConfigurationInstance } from '@dz-web/esboot';
import type { CustomViteConfiguration } from '../types';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { build, createServer } from 'vite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { addCopyPlugin } from './add-plugin-copy';

describe('copy plugin asset paths', () => {
  let root: string;

  beforeEach(async () => {
    root = await mkdtemp(join(process.cwd(), '.copy-plugin-test-'));
    await mkdir(join(root, 'config/static/nested'), { recursive: true });
    await writeFile(join(root, 'config/config.js'), 'window.config = {};');
    await writeFile(join(root, 'config/static/test.txt'), 'static asset');
    await writeFile(join(root, 'config/static/nested/test.txt'), 'nested asset');
    await writeFile(join(root, 'index.html'), '<html><body>copy test</body></html>');
  });

  afterEach(async () => {
    await rm(root, { recursive: true, force: true });
  });

  async function createConfig() {
    const cfg = {
      config: {
        cwd: root,
        staticPathList: [
          {
            from: join(root, 'config/config.js'),
            to: './config.js',
          },
          {
            from: join(root, 'config/static'),
            to: './static',
          },
        ],
      },
    } as unknown as ConfigurationInstance;
    const viteCfg = { plugins: [] } as unknown as CustomViteConfiguration;
    await addCopyPlugin(cfg, viteCfg);
    return {
      root,
      configFile: false as const,
      publicDir: false as const,
      logLevel: 'silent' as const,
      plugins: viteCfg.plugins,
    };
  }

  it('serves config at the root and preserves the static subtree', async () => {
    const server = await createServer({
      ...await createConfig(),
      appType: 'custom',
      server: { host: '127.0.0.1', port: 0 },
    });
    try {
      await server.listen();
      const address = server.httpServer!.address();
      if (!address || typeof address === 'string') throw new Error('Expected a listening TCP server');
      for (const [path, content] of [
        ['/config.js', 'window.config = {};'],
        ['/static/test.txt', 'static asset'],
        ['/static/nested/test.txt', 'nested asset'],
      ]) {
        const response = await fetch(`http://127.0.0.1:${address.port}${path}`);
        expect(response.status, path).toBe(200);
        expect(await response.text(), path).toBe(content);
      }
    }
    finally {
      await server.close();
    }
  });

  it('builds config at the root and preserves the static subtree', async () => {
    await build(await createConfig());
    expect(await readFile(join(root, 'dist/config.js'), 'utf8')).toBe('window.config = {};');
    expect(await readFile(join(root, 'dist/static/test.txt'), 'utf8')).toBe('static asset');
    expect(await readFile(join(root, 'dist/static/nested/test.txt'), 'utf8')).toBe('nested asset');
    await expect(readFile(join(root, 'dist/config/config.js'))).rejects.toMatchObject({ code: 'ENOENT' });
    await expect(readFile(join(root, 'dist/test.txt'))).rejects.toMatchObject({ code: 'ENOENT' });
  });
});
