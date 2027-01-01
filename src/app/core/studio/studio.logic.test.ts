import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { STUDIO_PROJECTS } from '../../data/studio.data';
import {
  CommandItem,
  evaluateCliCommand,
  filterCommands,
  filterProjects,
  formatIstClock,
  nextThemeInCycle,
  validateContactForm,
  wrapIndex
} from './studio.logic';

describe('studio.logic', () => {
  it('filters original projects by category', () => {
    assert.equal(filterProjects(STUDIO_PROJECTS, 'all').length, 6);
    assert.equal(filterProjects(STUDIO_PROJECTS, 'ai').length, 2);
    assert.equal(filterProjects(STUDIO_PROJECTS, 'enterprise').length, 2);
    assert.equal(filterProjects(STUDIO_PROJECTS, 'fullstack').length, 2);
  });

  it('wraps indices safely in both directions', () => {
    assert.equal(wrapIndex(0, -1, 5), 4);
    assert.equal(wrapIndex(4, 1, 5), 0);
    assert.equal(wrapIndex(2, 1, 5), 3);
    assert.equal(wrapIndex(0, 1, 0), 0);
  });

  it('cycles through all three art-direction themes', () => {
    assert.equal(nextThemeInCycle('noir'), 'alabaster');
    assert.equal(nextThemeInCycle('alabaster'), 'volt');
    assert.equal(nextThemeInCycle('volt'), 'noir');
  });

  it('validates contact form fields properly', () => {
    assert.equal(validateContactForm('', 'a@b.com', 'hi').valid, false);
    assert.equal(validateContactForm('Alex', 'not-an-email', 'hi').valid, false);
    assert.equal(validateContactForm('Alex', 'a@b.com', '   ').valid, false);
    assert.equal(validateContactForm('Alex', 'alex@example.com', 'Let us collaborate').valid, true);
  });

  it('filters command palette items case-insensitively', () => {
    const cmds: CommandItem[] = [
      { id: 'work', label: '01 Selected Work', group: 'Navigation', subtitle: 'Jump to archive', keywords: 'projects' },
      { id: 'volt', label: 'Kinetic Volt Theme', group: 'Theme', subtitle: 'Lime on obsidian', keywords: 'dark lime' }
    ];
    assert.equal(filterCommands(cmds, '').length, 2);
    assert.equal(filterCommands(cmds, 'lime').length, 1);
    assert.equal(filterCommands(cmds, 'lime')[0].id, 'volt');
  });

  it('evaluates CLI commands against original portfolio data', () => {
    assert.equal(evaluateCliCommand('help', STUDIO_PROJECTS, 'noir').type, 'output');
    assert.equal(evaluateCliCommand('clear', STUDIO_PROJECTS, 'noir').type, 'clear');
    assert.equal(evaluateCliCommand('cv', STUDIO_PROJECTS, 'noir').type, 'open-resume');
    const whoRes = evaluateCliCommand('whoami', STUDIO_PROJECTS, 'noir');
    assert.match(whoRes.lines[0], /Suprabhat Kumar/);
    const themeRes = evaluateCliCommand('theme', STUDIO_PROJECTS, 'noir');
    assert.equal(themeRes.type, 'cycle-theme');
    assert.equal(themeRes.nextTheme, 'alabaster');
    const projRes = evaluateCliCommand('projects', STUDIO_PROJECTS, 'noir');
    assert.equal(projRes.lines.length, 6);
    assert.equal(evaluateCliCommand('unknown', STUDIO_PROJECTS, 'noir').type, 'error');
  });

  it('formats IST clock string', () => {
    const result = formatIstClock(new Date('2026-06-01T12:00:00Z'));
    assert.match(result, /^\d{2}:\d{2}:\d{2} IST$/);
  });
});
