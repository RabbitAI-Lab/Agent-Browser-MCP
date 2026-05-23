import { describe, it, expect } from 'vitest';
import {
  buildDashboardStartCommand, buildDashboardStopCommand,
} from '../../../src/tools/dashboard.js';

describe('dashboard commands', () => {
  it('buildDashboardStartCommand - default port', () => {
    expect(buildDashboardStartCommand({})).toBe('dashboard start');
  });

  it('buildDashboardStartCommand - custom port', () => {
    expect(buildDashboardStartCommand({ port: 8080 })).toBe('dashboard start --port 8080');
  });

  it('buildDashboardStopCommand', () => {
    expect(buildDashboardStopCommand()).toBe('dashboard stop');
  });
});
