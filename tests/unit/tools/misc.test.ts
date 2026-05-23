import { describe, it, expect } from 'vitest';
import {
  buildDoctorCommand, buildChatCommand, buildPushstateCommand,
  buildProfilesCommand, buildSessionCommand, buildVitalsCommand,
  buildAddinitscriptCommand, buildRemoveinitscriptCommand,
} from '../../../src/tools/misc.js';

describe('misc commands', () => {
  it('buildDoctorCommand - basic', () => {
    expect(buildDoctorCommand({})).toBe('doctor');
  });

  it('buildDoctorCommand - with fix', () => {
    expect(buildDoctorCommand({ fix: true })).toBe('doctor --fix');
  });

  it('buildChatCommand - with message', () => {
    expect(buildChatCommand({ message: 'open example.com' })).toBe("chat 'open example.com'");
  });

  it('buildChatCommand - with model', () => {
    expect(buildChatCommand({ message: 'test', model: 'gpt-4' })).toBe("chat test --model gpt-4");
  });

  it('buildPushstateCommand', () => {
    expect(buildPushstateCommand({ url: 'https://example.com/page2' })).toBe('pushstate https://example.com/page2');
  });

  it('buildProfilesCommand', () => {
    expect(buildProfilesCommand()).toBe('profiles');
  });

  it('buildSessionCommand', () => {
    expect(buildSessionCommand()).toBe('session');
  });

  it('buildVitalsCommand - no url', () => {
    expect(buildVitalsCommand({})).toBe('vitals');
  });

  it('buildVitalsCommand - with url', () => {
    expect(buildVitalsCommand({ url: 'https://example.com' })).toBe('vitals https://example.com');
  });

  it('buildAddinitscriptCommand', () => {
    expect(buildAddinitscriptCommand({ script: 'console.log("hi")' })).toBe("addinitscript 'console.log(\"hi\")'");
  });

  it('buildRemoveinitscriptCommand', () => {
    expect(buildRemoveinitscriptCommand({ identifier: 'script-1' })).toBe('removeinitscript script-1');
  });
});
