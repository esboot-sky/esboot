import type { EnvProvider } from '@dz-web/esboot-common/environment';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import process from 'node:process';
import {
  createRecordEnvProvider,
  setShellEnvProvider,
  shellEnv,
} from '@dz-web/esboot-common/environment';
import { ESLint } from 'eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import createConfig from './eslint';

let previousProvider: EnvProvider;

describe('createConfig', () => {
  beforeEach(() => {
    previousProvider = setShellEnvProvider(createRecordEnvProvider({}));
  });

  afterEach(() => {
    setShellEnvProvider(previousProvider);
  });

  it.each(['jsx', 'tsx'])('resolves consumer %s config with every enabled rule registered', async (extension) => {
    const config = await createConfig();
    const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: config });
    const resolved = await eslint.calculateConfigForFile(`src/sample.${extension}`);

    expect(resolved).toBeDefined();
    for (const [name, setting] of Object.entries(resolved.rules)) {
      const severity = Array.isArray(setting)
        ? setting[0]
        : setting;
      if (severity === 0 || severity === 'off' || !name.includes('/')) {
        continue;
      }
      const namespace = Object.keys(resolved.plugins).find(key => name.startsWith(`${key}/`));
      expect(namespace, name).toBeDefined();
      expect(resolved.plugins[namespace!].rules?.[name.slice(namespace!.length + 1)], name).toBeDefined();
    }
    for (const [name, severity] of Object.entries(reactHooks.configs['recommended-latest'].rules)) {
      expect(resolved.rules[name][0], name).toBe(({ error: 2, warn: 1, off: 0 })[severity]);
    }
    expect(resolved.rules['react/no-missing-context-display-name']).toEqual([2]);
    expect(resolved.rules['react/no-missing-component-display-name']).toEqual([2]);
  });

  it('enables the TypeScript project service by default for consuming projects', async () => {
    const config = await createConfig();
    const reactConfig = config.find((item) => {
      const files = Array.isArray(item.files) ? item.files : [];
      return files.includes('**/*.{jsx,ts,tsx}');
    });
    const parserOptions = reactConfig?.languageOptions?.parserOptions as Record<string, unknown> | undefined;

    expect(parserOptions).toMatchObject({
      projectService: true,
      tsconfigRootDir: process.cwd(),
    });
  });

  it('disables the TypeScript project service when explicitly requested', async () => {
    shellEnv.set('ESBOOT_ESLINT_PROJECT_SERVICE', '0');

    const config = await createConfig();
    const reactConfig = config.find((item) => {
      const files = Array.isArray(item.files) ? item.files : [];
      return files.includes('**/*.{jsx,ts,tsx}');
    });
    const parserOptions = reactConfig?.languageOptions?.parserOptions as Record<string, unknown> | undefined;

    expect(parserOptions).not.toHaveProperty('projectService');
    expect(parserOptions).not.toHaveProperty('tsconfigRootDir');
  });

  it('keeps the environment override authoritative over custom React parser options', async () => {
    shellEnv.set('ESBOOT_ESLINT_PROJECT_SERVICE', '0');

    const config = await createConfig({
      reactConfig: {
        languageOptions: {
          parserOptions: {
            projectService: true,
            tsconfigRootDir: '/custom/project',
          },
        },
      },
    });
    const reactConfig = config.find((item) => {
      const files = Array.isArray(item.files) ? item.files : [];
      return files.includes('**/*.{jsx,ts,tsx}');
    });
    const parserOptions = reactConfig?.languageOptions?.parserOptions as Record<string, unknown> | undefined;

    expect(parserOptions).not.toHaveProperty('projectService');
    expect(parserOptions).not.toHaveProperty('tsconfigRootDir');
  });

  it('enables the TypeScript project service when explicitly requested', async () => {
    shellEnv.set('ESBOOT_ESLINT_PROJECT_SERVICE', '1');

    const config = await createConfig();
    const reactConfig = config.find((item) => {
      const files = Array.isArray(item.files) ? item.files : [];
      return files.includes('**/*.{jsx,ts,tsx}');
    });
    const parserOptions = reactConfig?.languageOptions?.parserOptions as Record<string, unknown> | undefined;

    expect(parserOptions).toMatchObject({
      projectService: true,
      tsconfigRootDir: process.cwd(),
    });
  });

  it('uses the Tailwind 4 rule names and keeps new recommended rules enabled', async () => {
    const config = await createConfig();
    const reactConfig = config.find((item) => {
      const files = Array.isArray(item.files) ? item.files : [];
      return files.includes('**/*.{jsx,ts,tsx}');
    });

    expect(reactConfig).toBeDefined();

    const rules = reactConfig?.rules as Record<string, unknown>;

    expect(rules['better-tailwindcss/no-unregistered-classes']).toBe('off');
    expect(rules['better-tailwindcss/no-unknown-classes']).toBe('off');
    expect(rules['better-tailwindcss/enforce-canonical-classes']).toBeDefined();
    expect(rules['better-tailwindcss/enforce-consistent-variant-order']).toBeDefined();
    expect(rules['better-tailwindcss/enforce-logical-properties']).toBeDefined();
  });

  it('keeps React display-name checks enabled while avoiding a direct eslint-plugin-react dependency', async () => {
    const config = await createConfig();
    const reactConfig = config.find((item) => {
      const files = Array.isArray(item.files) ? item.files : [];
      return files.includes('**/*.{jsx,ts,tsx}');
    });

    expect(reactConfig).toBeDefined();

    const rules = reactConfig?.rules as Record<string, unknown>;

    expect(rules['react/no-missing-context-display-name']).toBe('error');
    expect(rules['react/no-missing-component-display-name']).toBe('error');
    expect(reactConfig?.plugins?.['react-hooks']).toBe(reactHooks);
    expect(rules['react-hooks/rules-of-hooks']).toBe('error');
  });

  it('disables style/max-len for json, jsonc, and json5 files', async () => {
    const config = await createConfig();
    const maxLenOffConfigs = config.filter((item) => {
      const files = Array.isArray(item.files) ? item.files : (item.files ? [item.files] : []);
      const matchesJson = files.some(file => file.includes('*.json') || file.includes('**/*.json'));
      const rules = (item.rules as Record<string, unknown>) || {};
      return matchesJson && rules['style/max-len'] === 'off';
    });

    expect(maxLenOffConfigs.length).toBeGreaterThan(0);
  });
});

describe('package manifest', () => {
  it('does not expose unnecessary lint peers to esboot consumers', () => {
    const packageJson = JSON.parse(
      readFileSync(join(process.cwd(), 'packages/lint/package.json'), 'utf8'),
    ) as {
      peerDependencies?: Record<string, string>;
      dependencies?: Record<string, string>;
    };

    expect(packageJson.peerDependencies?.stylelint).toBeUndefined();
    expect(packageJson.dependencies?.stylelint).toBeDefined();
    expect(packageJson.dependencies?.['eslint-plugin-react']).toBeUndefined();
  });
});
