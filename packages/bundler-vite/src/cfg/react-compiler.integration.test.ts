import type { PluginOption } from 'vite';
import { build } from 'vite';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@dz-web/esboot-bundler-common', async () => {
  const { addReactCompiler } = await import('../../../bundler-common/src/babel/add-react-compiler');
  return {
    addReactCompiler,
    addDefine: () => ({}),
    addPostcssPluginESBoot: () => false,
    addPostcssPluginTailwindcss: () => false,
    addPostcssPluginPx2rem: () => false,
    addPostcssPluginFontZoom: () => false,
    resolveViteFrameworkPlugins: () => undefined,
    shouldUseReactStyleNamePlugin: () => false,
  };
});

vi.mock('../plugins/add-plugin-copy', () => ({
  addCopyPlugin: () => {},
}));
vi.mock('../plugins/add-plugin-lang-json-picker', () => ({
  addLangJsonPicker: () => {},
}));
vi.mock('../plugins/add-plugin-svgr', () => ({
  addSvgrPlugin: () => {},
}));
vi.mock('./build/add-build-cfg', () => ({
  addBuildCfg: () => {},
}));
vi.mock('./partials/add-dev-server', () => ({
  addDevServer: () => {},
}));
vi.mock('./partials/add-entry', () => ({
  addEntry: () => {},
}));
vi.mock('./partials/add-resolve', () => ({
  addResolve: () => {},
}));
vi.mock('./partials/add-style', () => ({
  addStyle: () => {},
}));
vi.mock('../../../plugin-vitest/dist/alias.js', () => ({ alias: {} }));

const fixture = `
export function Greeting({ name }: { name: string }) {
  return <h1>{name.toUpperCase()}</h1>;
}
`;

const factories = {
  vite: async (cfg: any) => (await import('./get-cfg')).getCfg(cfg, 'production'),
  vitest: async (cfg: any) => (await import('../../../plugin-vitest/config/create-vitest-vite-config')).createVitestViteConfig(cfg),
};

describe.each(Object.entries(factories))('%s React compiler integration', (_name, createConfig) => {
  it.each([
    [true, '/esboot-compiler-fixture.tsx', true],
    [false, '/esboot-compiler-fixture.tsx', false],
    [true, '/esboot-compiler-fixture.tsx?fixture', true],
    [true, '/node_modules/esboot-compiler-fixture.tsx', false],
  ])('builds typed TSX with enable=%s, id=%s, compiled=%s', async (enable, id, compiled) => {
    const cfg = await createConfig({
      config: {
        cwd: process.cwd(),
        publicPath: '/',
        isDev: false,
        sourceMap: true,
        alias: {},
        experimental: {
          reactCompiler: { enable, target: '19' },
        },
      },
    });
    const result = await build({
      configFile: false,
      logLevel: 'silent',
      plugins: [
        ...cfg.plugins as PluginOption[],
        {
          name: 'compiler-fixture',
          resolveId: source => source === id
            ? id
            : undefined,
          load: source => source === id
            ? fixture
            : undefined,
        },
      ],
      build: {
        write: false,
        sourcemap: true,
        minify: false,
        rollupOptions: {
          input: id,
          preserveEntrySignatures: 'strict',
          external: [/^react(?:\/|$)/],
          output: { format: 'es' },
        },
      },
    });

    expect(Array.isArray(result)).toBe(false);
    if (Array.isArray(result) || !('output' in result)) throw new Error('Expected a single build output');

    const chunk = result.output.find(output => output.type === 'chunk');
    expect(chunk).toBeDefined();
    expect(chunk!.code).toContain('Greeting');
    expect(chunk!.code).not.toContain('name: string');
    expect(chunk!.code.includes('react/compiler-runtime')).toBe(compiled);
    expect(chunk!.map?.sources.some(source => source.endsWith(id.slice(1)))).toBe(true);
    expect(chunk!.map?.sourcesContent).toContain(fixture);
    expect(chunk!.map?.mappings.length).toBeGreaterThan(0);
  });
});
