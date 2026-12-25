import type { ConfigurationInstance } from '@dz-web/esboot';
import type { Environment } from '@dz-web/esboot-common';
import type { BundlerViteOptions, CustomViteConfiguration } from '../types';
import { join } from 'node:path';
import {
  addDefine,
  addPostcssPluginESBoot,
  addPostcssPluginFontZoom,
  addPostcssPluginPx2rem,
  addPostcssPluginTailwindcss,
  addReactCompiler,
  resolveViteFrameworkPlugins,
} from '@dz-web/esboot-bundler-common';
import { getCacheDir } from '@dz-web/esboot-common';
import { resolveTailwindConfig } from '@dz-web/esboot-common/cfg';
import babel from '@rolldown/plugin-babel';
import react from '@vitejs/plugin-react';
import { addCopyPlugin } from '../plugins/add-plugin-copy';
import { addLangJsonPicker } from '../plugins/add-plugin-lang-json-picker';
import { addSvgrPlugin } from '../plugins/add-plugin-svgr';
import { addBuildCfg } from './build/add-build-cfg';
import { addDevServer } from './partials/add-dev-server';
import { addEntry } from './partials/add-entry';
import { addResolve } from './partials/add-resolve';
import { addStyle } from './partials/add-style';

export async function getCfg(cfg: ConfigurationInstance, mode: Environment, options?: {
  onModifyBundlerConfig?: (cfg: CustomViteConfiguration) => CustomViteConfiguration;
}): Promise<CustomViteConfiguration> {
  const { onModifyBundlerConfig } = options || {};
  const { cwd, bundlerOptions = {}, publicPath, sourceMap, isDev } = cfg.config;
  const { customConfig } = bundlerOptions as BundlerViteOptions;
  const { enable, version: tailwindVersion } = resolveTailwindConfig(cfg.config);
  const providedFrameworkPlugins = await resolveViteFrameworkPlugins(
    bundlerOptions as BundlerViteOptions,
    {
      target: 'vite',
      isDev,
    },
  );
  const reactCompiler = !providedFrameworkPlugins && !isDev && addReactCompiler(cfg);
  const frameworkPlugins = providedFrameworkPlugins || [
    react(),
    ...(reactCompiler
      ? [
          babel({
            plugins: [reactCompiler],
          }),
        ]
      : []),
  ];

  const forceCssSideEffectsPlugin = {
    name: 'esboot-force-css-side-effects',
    configResolved(resolvedConfig: any) {
      const cssPostPlugin = resolvedConfig.plugins.find((p: any) => p?.name === 'vite:css-post');
      const originalTransform = cssPostPlugin?.transform?.handler || cssPostPlugin?.transform;
      if (typeof originalTransform !== 'function') return;

      const newTransform = async function(this: any, code: string, id: string, ...args: any[]) {
        const result = await originalTransform.call(this, code, id, ...args);
        if (!result || !/\.(css|scss|sass|less)(\?.*)?$/.test(id)) return result;

        const isObject = typeof result === 'object';
        const originalCode = isObject ? result.code : result;
        const patchedCode = `${originalCode}\n;if(typeof window!=="undefined")window.__css_side_effect_marker__=true;`;

        return isObject
          ? { ...result, code: patchedCode, moduleSideEffects: true }
          : { code: patchedCode, moduleSideEffects: true };
      };

      if (cssPostPlugin.transform.handler) {
        cssPostPlugin.transform.handler = newTransform;
      } else {
        cssPostPlugin.transform = newTransform;
      }
    },
  };

  let viteCfg: CustomViteConfiguration = {
    plugins: [
      forceCssSideEffectsPlugin,
      ...(frameworkPlugins as CustomViteConfiguration['plugins'] || []),
    ],
    mode,
    configFile: false,
    publicDir: false,
    base: publicPath,
    root: cwd,
    cacheDir: join(getCacheDir(cwd), '.vite'),
    define: {
      ...addDefine(cfg),
    },
    dev: {
      sourcemap: { css: sourceMap },
    },
    css: {
      preprocessorOptions: {
        scss: {},
      },
      postcss: {
        plugins: [
          await addPostcssPluginESBoot(cfg),
          enable && (tailwindVersion === '3' || tailwindVersion === 'next')
            ? await addPostcssPluginTailwindcss(cfg)
            : false,
          await addPostcssPluginPx2rem(cfg),
          await addPostcssPluginFontZoom(cfg),
        ].filter(Boolean),
      },
    },
    optimizeDeps: {
      exclude: [
        'vite-plugin-static-copy',
      ],
    },
    sharedConfig: {
      pages: {},
    },
  };

  await addEntry(cfg, viteCfg);
  await addDevServer(cfg, viteCfg);
  await addResolve(cfg, viteCfg);

  await addSvgrPlugin(cfg, viteCfg);
  await addCopyPlugin(cfg, viteCfg);
  await addLangJsonPicker(cfg, viteCfg);
  await addStyle(cfg, viteCfg);
  await addBuildCfg(cfg, viteCfg);

  if (onModifyBundlerConfig) {
    viteCfg = onModifyBundlerConfig(viteCfg);
  }
  return customConfig
    ? customConfig(viteCfg, cfg.config)
    : viteCfg;
}
