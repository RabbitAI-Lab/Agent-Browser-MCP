import { describe, it, expect } from 'vitest';
import {
  buildSnapshotCommand, buildGetCommand, buildIsCommand,
  buildFindCommand, buildEvalCommand,
} from '../../../src/tools/query.js';

describe('query commands', () => {
  describe('buildSnapshotCommand', () => {
    it('should build basic snapshot', () => {
      expect(buildSnapshotCommand({})).toBe('snapshot');
    });

    it('should add -i flag', () => {
      expect(buildSnapshotCommand({ interactive: true })).toBe('snapshot -i');
    });

    it('should add -c flag', () => {
      expect(buildSnapshotCommand({ compact: true })).toBe('snapshot -c');
    });

    it('should add -d flag', () => {
      expect(buildSnapshotCommand({ depth: 3 })).toBe('snapshot -d 3');
    });

    it('should add -s flag', () => {
      expect(buildSnapshotCommand({ selector: '.main' })).toBe('snapshot -s .main');
    });

    it('should combine multiple flags', () => {
      expect(buildSnapshotCommand({ interactive: true, compact: true, depth: 5 }))
        .toBe('snapshot -i -c -d 5');
    });
  });

  describe('buildGetCommand', () => {
    it('should build get text with selector', () => {
      expect(buildGetCommand({ what: 'text', selector: 'h1' })).toBe('get text h1');
    });

    it('should build get url without selector', () => {
      expect(buildGetCommand({ what: 'url' })).toBe('get url');
    });

    it('should build get attr with attribute name', () => {
      expect(buildGetCommand({ what: 'attr', selector: '@e1', attribute: 'href' })).toBe('get attr @e1 href');
    });

    it('should build get title without selector', () => {
      expect(buildGetCommand({ what: 'title' })).toBe('get title');
    });
  });

  describe('buildIsCommand', () => {
    it('should build is visible', () => {
      expect(buildIsCommand({ what: 'visible', selector: '@e1' })).toBe('is visible @e1');
    });

    it('should build is enabled', () => {
      expect(buildIsCommand({ what: 'enabled', selector: '#btn' })).toBe("is enabled '#btn'");
    });

    it('should build is checked', () => {
      expect(buildIsCommand({ what: 'checked', selector: '@e3' })).toBe('is checked @e3');
    });
  });

  describe('buildFindCommand', () => {
    it('should build find with role', () => {
      expect(buildFindCommand({ locator: 'role', value: 'button' })).toBe('find role button');
    });

    it('should build find with action', () => {
      expect(buildFindCommand({ locator: 'text', value: 'Submit', action: 'click' })).toBe('find text Submit click');
    });

    it('should build find with action text', () => {
      expect(buildFindCommand({ locator: 'role', value: 'textbox', action: 'fill', actionText: 'hello' }))
        .toBe('find role textbox fill hello');
    });

    it('should build find with --name', () => {
      expect(buildFindCommand({ locator: 'role', value: 'button', name: 'Submit' }))
        .toBe('find role button --name Submit');
    });

    it('should build find with --exact', () => {
      expect(buildFindCommand({ locator: 'text', value: 'Login', exact: true }))
        .toBe('find text Login --exact');
    });
  });

  describe('buildEvalCommand', () => {
    it('should build eval command', () => {
      expect(buildEvalCommand({ script: 'document.title' })).toBe('eval document.title');
    });

    it('should escape JS with single quotes', () => {
      // 包含单引号的字符串会被 shellEscape 用单引号包裹并转义内部引号
      const result = buildEvalCommand({ script: "document.querySelector('h1').textContent" });
      expect(result).toContain('eval');
      expect(result).toContain('document.querySelector');
      expect(result).toMatch(/^eval '/);
    });
  });
});
