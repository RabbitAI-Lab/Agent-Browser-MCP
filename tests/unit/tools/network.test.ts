import { describe, it, expect } from 'vitest';
import {
  buildNetworkRouteCommand, buildNetworkUnrouteCommand, buildNetworkRequestsCommand,
  buildNetworkRequestDetailCommand, buildNetworkHarCommand,
} from '../../../src/tools/network.js';

describe('network commands', () => {
  it('buildNetworkRouteCommand - basic', () => {
    expect(buildNetworkRouteCommand({ url: '/api/*' })).toBe('network route /api/*');
  });

  it('buildNetworkRouteCommand - with abort', () => {
    expect(buildNetworkRouteCommand({ url: '/ads/*', abort: true })).toBe('network route /ads/* --abort');
  });

  it('buildNetworkRouteCommand - with body', () => {
    expect(buildNetworkRouteCommand({ url: '/api', body: '{"ok":true}' })).toBe("network route /api --body '{\"ok\":true}'");
  });

  it('buildNetworkUnrouteCommand - all', () => {
    expect(buildNetworkUnrouteCommand({})).toBe('network unroute');
  });

  it('buildNetworkUnrouteCommand - specific', () => {
    expect(buildNetworkUnrouteCommand({ url: '/api/*' })).toBe('network unroute /api/*');
  });

  it('buildNetworkRequestsCommand - basic', () => {
    expect(buildNetworkRequestsCommand({})).toBe('network requests');
  });

  it('buildNetworkRequestsCommand - with flags', () => {
    expect(buildNetworkRequestsCommand({ clear: true, filter: 'api' })).toBe("network requests --clear --filter api");
  });

  it('buildNetworkRequestDetailCommand', () => {
    expect(buildNetworkRequestDetailCommand({ requestId: 'r1' })).toBe('network request r1');
  });

  it('buildNetworkHarCommand - start', () => {
    expect(buildNetworkHarCommand({ action: 'start' })).toBe('network har start');
  });

  it('buildNetworkHarCommand - stop with path', () => {
    expect(buildNetworkHarCommand({ action: 'stop', path: '/tmp/out.har' })).toBe('network har stop /tmp/out.har');
  });
});
