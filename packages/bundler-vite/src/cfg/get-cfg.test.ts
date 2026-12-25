import { beforeEach, describe, expect, it, vi } from 'vitest';

const react = vi.fn(() => ({ name: 'react' }));
const addDefine = vi.fn(() => ({ __DEV__: true }));
const addPostcssPluginESBoot = vi.fn(() => 'postcss-esboot');
const addPostcssPluginTailwindcss = vi.fn(() => 'postcss-tailwind');
const addPostcssPluginPx2rem = vi.fn(() => 'postcss-px2rem');
const addPostcssPluginFontZoom = vi.fn((cfg: any) => cfg.config.css?.fontZoom?.enable ? 'postcss-font-zoom' : false);
const addReactCompiler = vi.fn(() => 'react-compiler');
const resolveViteFrameworkPlugins = vi.fn(async (
  options?: {
    frameworkProvider?: {
      getPlugins: (context: { target: 'vite' | 'vitest'; isDev: boolean }) => unknown[];
    };
  },
  context?: { target: 'vite' | 'vitest'; isDev: boolean },
) => options?.frameworkProvider?.getPlugins(context!));
const addEntry = vi.fn();
const addDevServer = vi.fn();
const addResolve = vi.fn();
const addSvgrPlugin = vi.fn();
const addCopyPlugin = vi.fn();
const addLangJsonPicker = vi.fn();
const addStyle = vi.fn();
const addBuildCfg = vi.fn();

vi.mock('@rolldown/plugin-babel', () => ({
  default: (options: any) => ({ name: 'babel', options }),
}));

vi.mock('@vitejs/plugin-react', () => ({
  default: react,
}));

vi.mock('@dz-web/esboot-bundler-common', () => ({
  addDefine,
  addPostcssPluginESBoot,
  addPostcssPluginTailwindcss,
  addPostcssPluginPx2rem,
  addPostcssPluginFontZoom,
  addReactCompiler,
  resolveViteFrameworkPlugins,
}));

vi.mock('../plugins/add-plugin-copy', () => ({
  addCopyPlugin,
}));

vi.mock('../plugins/add-plugin-lang-json-picker', () => ({
  addLangJsonPicker,
}));

vi.mock('../plugins/add-plugin-svgr', () => ({
  addSvgrPlugin,
}));

vi.mock('./build/add-build-cfg', () => ({
  addBuildCfg,
}));

vi.mock('./partials/add-dev-server', () => ({
  addDevServer,
}));

vi.mock('./partials/add-entry', () => ({
  addEntry,
}));

vi.mock('./partials/add-resolve', () => ({
  addResolve,
}));

vi.mock('./partials/add-style', () => ({
  addStyle,
}));

describe('getCfg tailwind integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each([true, false])('maps sourceMap=%s to dev.sourcemap.css without deprecated CSS options', async (sourceMap) => {
    const { getCfg } = await import('./get-cfg');
    const result = await getCfg({
      config: {
        cwd: '/repo/app',
        publicPath: '/',
        sourceMap,
        isDev: true,
      },
    } as any, 'development');

    expect(result.dev?.sourcemap).toEqual({ css: sourceMap });
    expect(result.css).not.toHaveProperty('devSourcemap');
  });

  it('uses the postcss Tailwind plugin for next and skips the Vite Tailwind plugin', async () => {
    const { getCfg } = await import('./get-cfg');

    const cfg = await getCfg({
      config: {
        cwd: '/repo/app',
        publicPath: '/',
        sourceMap: false,
        isDev: true,
        css: {
          tailwind: {
            enable: true,
            version: 'next',
            separateImports: false,
          },
        },
      },
    } as any, 'development');

    expect(cfg.plugins).toEqual(
      expect.not.arrayContaining([
        expect.objectContaining({
          name: '@tailwindcss/vite',
        }),
      ]),
    );
    expect(cfg.cacheDir).toBe('/repo/app/node_modules/.cache/esboot/.vite');
    expect(cfg.css?.postcss?.plugins).toEqual(
      expect.arrayContaining([
        'postcss-esboot',
        'postcss-tailwind',
        'postcss-px2rem',
      ]),
    );
  });

  it('keeps the postcss tailwind plugin for version 3', async () => {
    const { getCfg } = await import('./get-cfg');

    const cfg = await getCfg({
      config: {
        cwd: '/repo/app',
        publicPath: '/',
        sourceMap: false,
        isDev: true,
        css: {
          tailwind: {
            enable: true,
            version: '3',
            separateImports: false,
          },
        },
      },
    } as any, 'development');

    expect(cfg.css?.postcss?.plugins).toEqual(
      expect.arrayContaining([
        'postcss-esboot',
        'postcss-tailwind',
        'postcss-px2rem',
      ]),
    );
  });

  it.each([
    [true, true, '18'],
    [false, false, '19'],
    [false, true, '18'],
    [false, true, '19'],
  ])('configures compiler with isDev=%s, enable=%s, target=%s', async (isDev, enable, target) => {
    addReactCompiler.mockImplementation((cfg: any) => cfg.config.experimental.reactCompiler.enable
      ? [
          'babel-plugin-react-compiler',
          { target: cfg.config.experimental.reactCompiler.target },
        ] as any
      : false as any);
    const { getCfg } = await import('./get-cfg');
    const result = await getCfg({
      config: {
        cwd: '/repo/app',
        publicPath: '/',
        isDev,
        alias: {},
        experimental: {
          reactCompiler: { enable, target },
        },
      },
    } as any, 'production');

    expect(react).toHaveBeenCalledWith();
    const babelPlugins = result.plugins!.filter((plugin: any) => plugin?.name === 'babel');
    expect(babelPlugins).toEqual(!isDev && enable
      ? [
          {
            name: 'babel',
            options: {
              plugins: [
                [
                  'babel-plugin-react-compiler',
                  { target },
                ],
              ],
            },
          },
        ]
      : []);
  });

  it('uses a configured framework provider instead of the default react plugin', async () => {
    const { getCfg } = await import('./get-cfg');
    const getPlugins = vi.fn(() => [
      { name: 'vue' },
      { name: 'vue-devtools' },
      { name: 'vue-jsx' },
    ]);

    const cfg = await getCfg({
      config: {
        cwd: '/repo/app',
        publicPath: '/',
        sourceMap: false,
        isDev: true,
        bundlerOptions: {
          frameworkProvider: {
            getPlugins,
          },
        },
        css: {
          tailwind: {
            enable: true,
            version: 'next',
            separateImports: false,
          },
        },
      },
    } as any, 'development');

    expect(react).not.toHaveBeenCalled();
    expect(getPlugins).toHaveBeenCalledWith({
      target: 'vite',
      isDev: true,
    });
    expect(cfg.plugins).toEqual(expect.arrayContaining([
      { name: 'vue' },
      { name: 'vue-devtools' },
      { name: 'vue-jsx' },
    ]));
  });

  it('includes the forceCssSideEffectsPlugin which forces moduleSideEffects: true on css/scss/sass/less files', async () => {
    const { getCfg } = await import('./get-cfg');

    const cfg = await getCfg({
      config: {
        cwd: '/repo/app',
        publicPath: '/',
        sourceMap: false,
        isDev: true,
      },
    } as any, 'development');

    const forcePlugin = cfg.plugins.find((p: any) => p && p.name === 'esboot-force-css-side-effects');
    expect(forcePlugin).toBeDefined();
    expect(forcePlugin.enforce).toBeUndefined();
    expect(forcePlugin.configResolved).toBeTypeOf('function');

    const mockCssPostPlugin = {
      name: 'vite:css-post',
      transform: {
        handler: vi.fn(async (code, id) => {
          if (id === 'style.css') return 'body {}';
          if (id === 'style.scss?module') return { code: '.test {}', map: null };
          if (id === 'index.js') return 'console.log()';
          return null;
        }),
      },
    };

    forcePlugin.configResolved({
      plugins: [mockCssPostPlugin],
    });

    const context = {};

    // Test patched transform on CSS string
    const result1 = await mockCssPostPlugin.transform.handler.call(context, 'body {}', 'style.css');
    expect(result1).toEqual({
      code: 'body {}\n;if(typeof window!=="undefined")window.__css_side_effect_marker__=true;',
      moduleSideEffects: true,
    });

    // Test patched transform on CSS object
    const result2 = await mockCssPostPlugin.transform.handler.call(context, '.test {}', 'style.scss?module');
    expect(result2).toEqual({
      code: '.test {}\n;if(typeof window!=="undefined")window.__css_side_effect_marker__=true;',
      map: null,
      moduleSideEffects: true,
    });

    // Test patched transform on JS string (should not modify moduleSideEffects)
    const result3 = await mockCssPostPlugin.transform.handler.call(context, 'console.log()', 'index.js');
    expect(result3).toBe('console.log()');
  });
});
