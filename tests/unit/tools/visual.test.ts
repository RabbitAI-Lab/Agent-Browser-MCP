import { describe, it, expect } from 'vitest';
import {
  buildScreenshotCommand, buildPdfCommand, buildDiffSnapshotCommand,
  buildDiffScreenshotCommand, buildDiffUrlCommand, buildHighlightCommand,
} from '../../../src/tools/visual.js';

describe('visual commands', () => {
  it('buildScreenshotCommand - basic', () => {
    expect(buildScreenshotCommand({})).toBe('screenshot');
  });

  it('buildScreenshotCommand - with path', () => {
    expect(buildScreenshotCommand({ path: '/tmp/shot.png' })).toBe('screenshot /tmp/shot.png');
  });

  it('buildScreenshotCommand - full page', () => {
    expect(buildScreenshotCommand({ full: true })).toBe('screenshot --full');
  });

  it('buildScreenshotCommand - annotated', () => {
    expect(buildScreenshotCommand({ annotate: true })).toBe('screenshot --annotate');
  });

  it('buildScreenshotCommand - with format and quality', () => {
    expect(buildScreenshotCommand({ format: 'jpeg', quality: 80 })).toBe('screenshot --screenshot-format jpeg --screenshot-quality 80');
  });

  it('buildPdfCommand', () => {
    expect(buildPdfCommand({ path: '/tmp/page.pdf' })).toBe('pdf /tmp/page.pdf');
  });

  it('buildDiffSnapshotCommand', () => {
    expect(buildDiffSnapshotCommand({})).toBe('diff snapshot');
  });

  it('buildDiffScreenshotCommand', () => {
    expect(buildDiffScreenshotCommand({ baseline: '/tmp/base.png' })).toBe('diff screenshot --baseline /tmp/base.png');
  });

  it('buildDiffUrlCommand', () => {
    expect(buildDiffUrlCommand({ url1: 'https://a.com', url2: 'https://b.com' })).toBe("diff url https://a.com https://b.com");
  });

  it('buildHighlightCommand', () => {
    expect(buildHighlightCommand({ selector: '@e1' })).toBe('highlight @e1');
  });
});
