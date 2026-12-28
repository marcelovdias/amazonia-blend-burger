import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { LOCAL_BLENDS } from '../src/data/blends.ts';
import { BLEND_PHOTO_KEYS, resolveBlendPhotoKey } from '../src/data/blendImageResolver.ts';

const BLENDS_ASSET_DIR = path.resolve(import.meta.dirname, '..', 'src', 'assets', 'blends');

test('every blend photo asset exists and is larger than 5 KB', () => {
  for (const key of BLEND_PHOTO_KEYS) {
    const extension = key.endsWith('-new') ? 'webp' : 'jpg';
    const filePath = path.join(BLENDS_ASSET_DIR, `${key}.${extension}`);
    assert.ok(fs.existsSync(filePath), `Missing image asset: ${filePath}`);
    const stat = fs.statSync(filePath);
    assert.ok(stat.size > 5 * 1024, `Image asset too small (${stat.size} bytes): ${key}`);
  }
});

test('all catalog blends resolve to a valid photo key and cover every asset', () => {
  const validKeys = new Set<string>(BLEND_PHOTO_KEYS);
  const usedKeys = new Set<string>();
  let totalBlends = 0;

  for (const [category, blends] of Object.entries(LOCAL_BLENDS)) {
    for (const blend of blends) {
      totalBlends += 1;
      const key = resolveBlendPhotoKey(blend);
      assert.ok(validKeys.has(key), `Invalid photo key "${key}" for "${blend.name}" (${category})`);
      usedKeys.add(key);
    }
  }

  assert.ok(totalBlends > 0, 'Catalog must contain blends');
  for (const key of BLEND_PHOTO_KEYS) {
    assert.ok(usedKeys.has(key), `Unused blend photo key (orphan asset): ${key}`);
  }
});

test('representative blends map to their expected photographic styles', () => {
  const allBlends = Object.values(LOCAL_BLENDS).flat();
  const findBlend = (name: string) => {
    const found = allBlends.find(b => b.name === name);
    assert.ok(found, `Blend not found in catalog: ${name}`);
    return found;
  };

  const expected: Array<[string, string]> = [
    ['Ultra Smash', 'smash-oklahoma'],
    ['Smash Bacon', 'smash-bacon'],
    ['Smash Pickle', 'smash-picles'],
    ['Guarita Burger', 'grelhado-salada'],
    ['Holy Burger (Original)', 'queijo-picles'],
    ['Buzina (Standard)', 'queijo-cebola-brioche'],
    ['Meats (Paulo Yoller)', 'grelhado-artesanal'],
    ['Cabana Burger (Smash)', 'smash-picles-brioche'],
    ['Bullguer (Standard)', 'smash-duplo-picles'],
    ['Short Rib Burger', 'grelhado-pao-rustico'],
    ['Alcatra Premium', 'steakhouse-brioche'],
    ['Acém e costela Angus', 'angus-gergelim'],
    ['Paleta e acém', 'caseiro-salada'],
    ['Smash Salad', 'salada-gergelim'],
    ['Smash BBQ', 'churrasco-rustico'],
    ['Smash Triple', 'duplo-cheddar'],
    ['X-Egg de Paleta', 'queijo-ovo'],
    ['The Spotted Pig (Roquefort Burger)', 'cogumelos-creme'],
    ['Fraldinha Red', 'pimenta-fresca'],
    ['Smash Crispy', 'cebola-crocante'],
    ['Pão com Carne (Standard)', 'cebola-queijo'],
    ['X-Salada Caseiro', 'bacon-salada'],
    ['X-Salada Express', 'queijo-classico'],
    ['Maminha Especial', 'maminha-grelhada'],
    ['Smash Cheddar', 'smash-cheddar'],
    ['X-Bacon de Chapa', 'x-bacon-chapa'],
    ['Smash Garlic', 'smash-alho'],
    ['X-Salada Popular', 'x-salada-fresco'],
    ['Brisket Blend', 'brisket-cebola'],
    ['Smash Jalapeño', 'smash-jalapeno'],
    ['Smash Trufado', 'smash-trufado'],
    ['Smash Egg', 'smash-egg'],
    ['Wagyu A5 Style', 'wagyu-prime'],
    ['Dry Aged Burger', 'dry-aged'],
    ['Costela 12h', 'tall-bombom'],
    ['Picanha Burger', 'flame-grill'],
    ['Underdog (Asado)', 'flame-grill'],
    ['Lanchonete da Cidade (Bombom)', 'tall-bombom'],
    ['X-Salada Clássico', 'smash-classic'],
    ['Z Deli (Classic)', 'classic-sp'],
    ['Trio do Dianteiro', 'dianteiro-chapa'],
  ];

  for (const [name, expectedKey] of expected) {
    const blend = findBlend(name);
    assert.equal(resolveBlendPhotoKey(blend), expectedKey, `Mismatch for "${name}"`);
  }
});
