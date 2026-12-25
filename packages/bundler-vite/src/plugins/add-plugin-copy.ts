import type { AddFunc } from '@/cfg/types';
import { statSync } from 'node:fs';
import { dirname, relative } from 'node:path';
import { pathExistsSync } from '@dz-web/esboot-common/fs-extra';
import { normalizePath } from 'vite';

export const addCopyPlugin: AddFunc = async (cfg, viteCfg) => {
  const { staticPathList, cwd } = cfg.config;
  const { viteStaticCopy } = await import('vite-plugin-static-copy');

  const filteredStaticPathList = staticPathList
    .map((item) => {
      if (pathExistsSync(item.from)) {
        return {
          src: normalizePath(relative(cwd, item.from)),
          dest: '.',
          rename: statSync(item.from).isDirectory()
            ? (_name: string, _extension: string, src: string) => ({
                stripBase: true,
                name: normalizePath(relative(dirname(item.from), src)),
              })
            : { stripBase: true },
        };
      }
      return null;
    })
    .filter(Boolean) as any[];

  viteCfg.plugins.push(
    viteStaticCopy({
      targets: filteredStaticPathList,
      silent: false,
    }),
  );
};
