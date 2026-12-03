import { test, expect } from 'bun:test';
import www from './www.js';

test('www redirige vers alcoria.fr en gardant le chemin', () => {
  const r = www.fetch(new Request('http://www.alcoria.fr/guides/?a=1'));
  expect(r.status).toBe(301);
  expect(r.headers.get('location')).toBe('https://alcoria.fr/guides/?a=1');
});
