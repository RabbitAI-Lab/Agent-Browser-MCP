import { describe, it, expect } from 'vitest';
import { buildBatchCommand } from '../../../src/tools/batch.js';

describe('batch commands', () => {
  it('buildBatchCommand - single command', () => {
    expect(buildBatchCommand({ commands: ['open https://example.com'] }))
      .toBe('batch "open https://example.com"');
  });

  it('buildBatchCommand - multiple commands', () => {
    expect(buildBatchCommand({ commands: ['open https://example.com', 'snapshot -i', 'close'] }))
      .toBe('batch "open https://example.com" "snapshot -i" "close"');
  });

  it('buildBatchCommand - with bail', () => {
    expect(buildBatchCommand({ commands: ['open https://example.com'], bail: true }))
      .toBe('batch "open https://example.com" --bail');
  });
});
