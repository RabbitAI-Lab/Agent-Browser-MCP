import { describe, it, expect } from 'vitest';
import {
  buildSetViewportCommand, buildSetDeviceCommand, buildSetGeolocationCommand,
  buildSetOfflineCommand, buildSetHeadersCommand, buildSetCredentialsCommand,
  buildSetColorSchemeCommand,
} from '../../../src/tools/browser-settings.js';

describe('browser-settings commands', () => {
  it('buildSetViewportCommand', () => {
    expect(buildSetViewportCommand({ width: 1920, height: 1080 })).toBe('set viewport 1920 1080');
  });

  it('buildSetDeviceCommand', () => {
    expect(buildSetDeviceCommand({ device: 'iPhone 15 Pro' })).toBe("set device 'iPhone 15 Pro'");
  });

  it('buildSetGeolocationCommand', () => {
    expect(buildSetGeolocationCommand({ latitude: 37.7749, longitude: -122.4194 })).toBe('set geo 37.7749 -122.4194');
  });

  it('buildSetOfflineCommand - enable', () => {
    expect(buildSetOfflineCommand({ enabled: true })).toBe('set offline on');
  });

  it('buildSetOfflineCommand - disable', () => {
    expect(buildSetOfflineCommand({ enabled: false })).toBe('set offline off');
  });

  it('buildSetOfflineCommand - default', () => {
    expect(buildSetOfflineCommand({})).toBe('set offline on');
  });

  it('buildSetHeadersCommand', () => {
    expect(buildSetHeadersCommand({ headers: '{"X-Custom":"value"}' })).toBe("set headers '{\"X-Custom\":\"value\"}'");
  });

  it('buildSetCredentialsCommand', () => {
    expect(buildSetCredentialsCommand({ username: 'user', password: 'pass' })).toBe('set credentials user pass');
  });

  it('buildSetColorSchemeCommand - dark', () => {
    expect(buildSetColorSchemeCommand({ scheme: 'dark' })).toBe('set media dark');
  });

  it('buildSetColorSchemeCommand - no scheme', () => {
    expect(buildSetColorSchemeCommand({})).toBe('set media');
  });
});
