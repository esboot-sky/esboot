import { execFileSync, execSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { afterEach, describe, expect, it, vi } from 'vitest';

const fixture = vi.hoisted(() => ({ cwd: '' }));

vi.mock('@dz-web/esboot-common/execa', () => ({
  exec: (command: string) => execSync(command, {
    cwd: fixture.cwd,
    env: {
      ...process.env,
      HUSKY: '',
      XDG_CONFIG_HOME: resolve(fixture.cwd, '.config'),
    },
    stdio: 'pipe',
  }),
}));

describe('husky installation', () => {
  afterEach(() => {
    if (fixture.cwd) {
      rmSync(fixture.cwd, { recursive: true, force: true });
    }
  });

  it('installs and runs both hooks from config/.husky in a real Git repository', async () => {
    fixture.cwd = mkdtempSync(resolve('packages/lint', '.husky-test-'));
    const git = (...args: string[]) => execFileSync('git', args, { cwd: fixture.cwd, encoding: 'utf8' });
    git('init');

    const { huskySetup } = await import('./index');
    huskySetup({
      cwd: fixture.cwd,
      configRootPath: resolve(fixture.cwd, 'config'),
    });

    expect(git('config', '--local', '--get', 'core.hooksPath').trim()).toBe('config/.husky/_');
    const bin = resolve(fixture.cwd, 'node_modules/.bin');
    mkdirSync(bin, { recursive: true });
    writeFileSync(resolve(bin, 'esboot'), '#!/bin/sh\nprintf "%s\\n" "$*" >> hooks.log\n', { mode: 0o755 });

    for (const hook of ['pre-commit', 'commit-msg']) {
      const content = readFileSync(resolve(fixture.cwd, 'config/.husky', hook), 'utf8');
      expect(content).not.toContain('husky.sh');
      execFileSync('sh', [
        resolve(fixture.cwd, 'config/.husky/_', hook),
        '.git/COMMIT_EDITMSG',
      ], {
        cwd: fixture.cwd,
        env: {
          ...process.env,
          HUSKY: '',
          XDG_CONFIG_HOME: resolve(fixture.cwd, '.config'),
        },
      });
    }

    expect(readFileSync(resolve(fixture.cwd, 'hooks.log'), 'utf8')).toBe(
      'exec_git_hooks --type pre-commit\nexec_git_hooks --type commit-msg\n',
    );
  });
});
