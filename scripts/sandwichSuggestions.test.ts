import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { sandwichSuggestion } from '../src/sandwichSuggestions.ts';
import { LOCAL_BLENDS } from '../src/data/blends.ts';

test('montagem pesquisada preserva quantidade de discos e indica fonte', () => {
  const burger = sandwichSuggestion("McDonald's (Big Mac)");
  assert.equal(burger.discs, 2);
  assert.equal(burger.amounts.pao, 1);
  assert.equal(burger.amounts.picles, 2);
  assert.match(burger.source!, /mcdonalds\.com\.br/);
});

test('todos os blends do catálogo têm uma montagem identificada e quantidades válidas', () => {
  for (const blend of Object.values(LOCAL_BLENDS).flat()) {
    const suggestion = sandwichSuggestion(blend.name);
    assert.ok(suggestion.description.length > 0, blend.name);
    assert.ok(suggestion.label.includes('fonte') || suggestion.label.includes('Sugestão'), blend.name);
    assert.ok(suggestion.discs >= 1 && suggestion.discs <= 4, blend.name);
    assert.ok(Object.values(suggestion.amounts).every(n => Number.isFinite(n) && n >= 0), blend.name);
  }
});

test('montagem genérica é identificada como sugestão e tem quantidades editáveis', () => {
  const burger = sandwichSuggestion('Smash Bacon');
  assert.equal(burger.amounts.bacon, 2);
  assert.match(burger.label, /Sugestão/);
  assert.equal(burger.source, undefined);
});
