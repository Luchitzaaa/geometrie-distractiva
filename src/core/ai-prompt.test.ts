// Întrebările pregătite pentru un asistent AI: complete, pe nivelul ales și destul de scurte pentru un link.
import { describe, it, expect } from 'vitest';
import { ASSISTANTS, LEVELS, MAX_QUERY, explainPrompt, quizPrompt, fitForLink } from './ai-prompt';
import { chapters } from '../chapters/registry';

const info = { grade: 'clasa a VII-a', chapter: 'Rombul', lesson: 'Aria rombului', content: 'Aria rombului e produsul diagonalelor împărțit la 2.' };

describe('întrebarea „n-am înțeles”', () => {
  it('spune clasa, lecția și ce scrie în ea', () => {
    const p = explainPrompt(info);
    for (const part of [info.grade, info.chapter, info.lesson, info.content, 'Nu am înțeles lecția.']) expect(p).toContain(part);
  });
  it('pune ce a scris elevul, pe un singur rând', () => {
    const p = explainPrompt(info, '  de ce se împarte\n la 2  ');
    expect(p).toContain('Nu am înțeles asta: de ce se împarte la 2');
    expect(p).not.toContain('Nu am înțeles lecția.');
  });
});

describe('întrebări în plus', () => {
  it('are cele patru niveluri cerute, cu texte diferite', () => {
    expect(LEVELS.map((l) => l.label)).toEqual(['Mic', 'Mediu', 'Mare', 'Olimpiadă']);
    const prompts = LEVELS.map((l) => quizPrompt(info, l.id));
    expect(new Set(prompts).size).toBe(4);
    for (const [i, p] of prompts.entries()) {
      expect(p).toContain(LEVELS[i].describe);
      expect(p).toContain('una câte una');
      expect(p).not.toMatch(/undefined|[şţŞŢ]/);
    }
  });
});

describe('linkul', () => {
  it('încape pentru orice lecție, chiar cu un enunț foarte lung, și păstrează cererea', () => {
    for (const c of chapters)
      for (const l of c.lessons) {
        const i = { grade: c.grade, chapter: c.title, lesson: l.title, content: Array(40).fill('Un rând lung din enunț, cu diacritice: ăâîșț.').join('\n') };
        for (const level of LEVELS) {
          const q = fitForLink(i, (x) => quizPrompt(x, level.id));
          expect(encodeURIComponent(q).length, l.id).toBeLessThanOrEqual(MAX_QUERY);
          expect(q).toContain(level.describe);
        }
        expect(fitForLink(i, (x) => explainPrompt(x, 'o'.repeat(160)))).toContain('Nu am înțeles asta');
      }
  });
  it('merge la cele două site-uri, cu textul întreg în adresă', () => {
    expect(ASSISTANTS.map((a) => a.name)).toEqual(['ChatGPT', 'Claude']);
    for (const a of ASSISTANTS) {
      const url = new URL(a.url('2 + 3 = 5 & „ghilimele”\nrând nou'));
      expect(url.protocol).toBe('https:');
      expect(url.searchParams.get('q')).toBe('2 + 3 = 5 & „ghilimele”\nrând nou');
    }
  });
});
