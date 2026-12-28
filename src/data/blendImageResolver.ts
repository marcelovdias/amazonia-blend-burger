import type { SuggestedBlend } from '../../types.ts';

export const BLEND_PHOTO_KEYS = [
  'smash-onion-new',
  'madero-new',
  'vinil-new',
  'tradi-new',
  'st-louis-new',
  'shoulder-new',
  'cupim-new',
  'vazio-new',
  'file-bacon-new',
  'whopper-new',
  'big-mac-new',
  'culver-new',
  'bleecker-new',
  'au-cheval-new',
  'peter-luger-new',

  'smash-oklahoma',
  'smash-classic',
  'smash-double',
  'smash-bacon',
  'smash-jalapeno',
  'smash-trufado',
  'smash-egg',
  'classic-sp',
  'dianteiro-chapa',
  'tall-bombom',
  'flame-grill',
  'wagyu-prime',
  'dry-aged',
  'x-salada-fresco',
  'smash-picles',
  'brisket-cebola',
  'maminha-grelhada',
  'smash-cheddar',
  'x-bacon-chapa',
  'smash-alho',
  'salada-gergelim',
  'churrasco-rustico',
  'duplo-cheddar',
  'queijo-ovo',
  'cogumelos-creme',
  'pimenta-fresca',
  'cebola-crocante',
  'cebola-queijo',
  'bacon-salada',
  'queijo-classico',
  'grelhado-salada',
  'queijo-picles',
  'queijo-cebola-brioche',
  'grelhado-artesanal',
  'smash-picles-brioche',
  'smash-duplo-picles',
  'grelhado-pao-rustico',
  'steakhouse-brioche',
  'angus-gergelim',
  'caseiro-salada',
] as const;

export type BlendPhotoKey = (typeof BLEND_PHOTO_KEYS)[number];

export const BLEND_PHOTO_META: Record<BlendPhotoKey, { alt: string }> = {
  'smash-onion-new': { alt: "Imagem ilustrativa do hamb\u00farguer Smash Onion" },
  'madero-new': { alt: "Imagem ilustrativa do hamb\u00farguer Madero (Tradicional)" },
  'vinil-new': { alt: "Imagem ilustrativa do hamb\u00farguer Vinil Burger" },
  'tradi-new': { alt: "Imagem ilustrativa do hamb\u00farguer Tradi (Or\u00e1culo)" },
  'st-louis-new': { alt: "Imagem ilustrativa do hamb\u00farguer St. Louis (NYC Style)" },
  'shoulder-new': { alt: "Imagem ilustrativa do hamb\u00farguer Shoulder Angus" },
  'cupim-new': { alt: "Imagem ilustrativa do hamb\u00farguer Cupim Defumado" },
  'vazio-new': { alt: "Imagem ilustrativa do hamb\u00farguer Vazio Ga\u00facho" },
  'file-bacon-new': { alt: "Imagem ilustrativa do hamb\u00farguer Fil\u00e9 Mignon & Bacon" },
  'whopper-new': { alt: "Imagem ilustrativa do hamb\u00farguer Burger King (Whopper)" },
  'big-mac-new': { alt: "Imagem ilustrativa do hamb\u00farguer McDonald's (Big Mac)" },
  'culver-new': { alt: "Imagem ilustrativa do hamb\u00farguer Culver's (Butter Burger)" },
  'bleecker-new': { alt: "Imagem ilustrativa do hamb\u00farguer Bleecker Burger (Bleecker Black)" },
  'au-cheval-new': { alt: "Imagem ilustrativa do hamb\u00farguer Au Cheval (Single)" },
  'peter-luger-new': { alt: "Imagem ilustrativa do hamb\u00farguer Peter Luger (Luger Burger)" },

  'smash-oklahoma': {
    alt: 'Hambúrguer smash estilo Oklahoma com bordas crocantes, cebola caramelizada fina e queijo derretido',
  },
  'smash-classic': {
    alt: 'Cheeseburger smash clássico na chapa com crosta dourada, cheddar derretido, picles e alface no pão macio',
  },
  'smash-double': {
    alt: 'Hambúrguer smash duplo ou triplo com discos finos prensados e camadas generosas de queijo cheddar derretido',
  },
  'smash-bacon': {
    alt: 'Hambúrguer artesanal com fatias crocantes de bacon defumado, cheddar derretido e toque de molho barbecue',
  },
  'smash-jalapeno': {
    alt: 'Hambúrguer smash picante com rodelas frescas de jalapeño, queijo derretido e borda selada na chapa',
  },
  'smash-trufado': {
    alt: 'Hambúrguer gourmet trufado com molho cremoso, cogumelos salteados e queijo maturado no pão brioche',
  },
  'smash-egg': {
    alt: 'Hambúrguer de chapa coberto com ovo frito de gema mole sobre queijo derretido e pão tostado',
  },
  'classic-sp': {
    alt: 'Hambúrguer artesanal clássico selado na chapa com queijo prato derretido, maionese da casa e pão brioche dourado',
  },
  'dianteiro-chapa': {
    alt: 'Hambúrguer de cortes do dianteiro selado na chapa com crosta dourada, queijo derretido simples e pão tostado na manteiga',
  },
  'tall-bombom': {
    alt: 'Hambúrguer alto estilo bombom de steakhouse com crosta escura caramelizada e interior suculento',
  },
  'flame-grill': {
    alt: 'Hambúrguer grelhado na brasa com marcas de grelha, fumaça sutil, queijo derretido e pão rústico tostado',
  },
  'wagyu-prime': {
    alt: 'Hambúrguer alto de cortes nobres Wagyu ou Angus suculento servido em pão brioche com gergelim',
  },
  'dry-aged': {
    alt: 'Hambúrguer dry aged cortado ao meio revelando crosta intensa e centro macio avermelhado de moagem grossa',
  },
  'x-salada-fresco': { alt: 'Hambúrguer ilustrativo com queijo, alface e tomate em pão com gergelim' },
  'smash-picles': { alt: 'Hambúrguer smash ilustrativo com cheddar e picles em pão tostado' },
  'brisket-cebola': { alt: 'Hambúrguer ilustrativo com queijo derretido e cebola caramelizada' },
  'maminha-grelhada': { alt: 'Hambúrguer ilustrativo grelhado com queijo e cebola caramelizada' },
  'smash-cheddar': { alt: 'Hambúrguer smash ilustrativo com cheddar derretido' },
  'x-bacon-chapa': { alt: 'Hambúrguer ilustrativo com bacon, queijo e alface' },
  'smash-alho': { alt: 'Hambúrguer smash ilustrativo com queijo e molho cremoso' },
  'salada-gergelim': { alt: 'Hambúrguer ilustrativo com queijo, alface e tomate em pão com gergelim' },
  'churrasco-rustico': { alt: 'Hambúrguer ilustrativo com molho barbecue e cebola caramelizada' },
  'duplo-cheddar': { alt: 'Hambúrguer ilustrativo com dois discos de carne e queijo' },
  'queijo-ovo': { alt: 'Hambúrguer ilustrativo com ovo frito e queijo' },
  'cogumelos-creme': { alt: 'Hambúrguer ilustrativo com cogumelos e queijo cremoso' },
  'pimenta-fresca': { alt: 'Hambúrguer ilustrativo com pimenta, queijo e salada' },
  'cebola-crocante': { alt: 'Hambúrguer ilustrativo com anéis de cebola crocante e queijo' },
  'cebola-queijo': { alt: 'Hambúrguer ilustrativo com cebola caramelizada e queijo' },
  'bacon-salada': { alt: 'Hambúrguer ilustrativo com bacon, alface, tomate e queijo' },
  'queijo-classico': { alt: 'Hambúrguer ilustrativo com carne e queijo em pão tostado' },
  'grelhado-salada': { alt: 'Hambúrguer ilustrativo com carne, queijo e salada' },
  'queijo-picles': { alt: 'Hambúrguer ilustrativo com queijo e picles' },
  'queijo-cebola-brioche': { alt: 'Hambúrguer ilustrativo com queijo e cebola' },
  'grelhado-artesanal': { alt: 'Hambúrguer ilustrativo em pão artesanal com queijo' },
  'smash-picles-brioche': { alt: 'Hambúrguer ilustrativo estilo smash em pão tostado' },
  'smash-duplo-picles': { alt: 'Hambúrguer ilustrativo com carne, queijo e picles' },
  'grelhado-pao-rustico': { alt: 'Hambúrguer ilustrativo grelhado em pão rústico' },
  'steakhouse-brioche': { alt: 'Hambúrguer ilustrativo de carne grelhada em pão brioche' },
  'angus-gergelim': { alt: 'Hambúrguer ilustrativo com carne grelhada em pão com gergelim' },
  'caseiro-salada': { alt: 'Hambúrguer ilustrativo caseiro com salada' },
};

const normalize = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const NEW_BLEND_MAP: Record<string, BlendPhotoKey> = {
  [normalize("Smash Onion")]: 'smash-onion-new',
  [normalize("Madero (Tradicional)")]: 'madero-new',
  [normalize("Vinil Burger")]: 'vinil-new',
  [normalize("Tradi (Or\u00e1culo)")]: 'tradi-new',
  [normalize("St. Louis (NYC Style)")]: 'st-louis-new',
  [normalize("Shoulder Angus")]: 'shoulder-new',
  [normalize("Cupim Defumado")]: 'cupim-new',
  [normalize("Vazio Ga\u00facho")]: 'vazio-new',
  [normalize("Fil\u00e9 Mignon & Bacon")]: 'file-bacon-new',
  [normalize("Burger King (Whopper)")]: 'whopper-new',
  [normalize("McDonald's (Big Mac)")]: 'big-mac-new',
  [normalize("Culver's (Butter Burger)")]: 'culver-new',
  [normalize("Bleecker Burger (Bleecker Black)")]: 'bleecker-new',
  [normalize("Au Cheval (Single)")]: 'au-cheval-new',
  [normalize("Peter Luger (Luger Burger)")]: 'peter-luger-new',
};

const EXACT_BLEND_MAP: Record<string, BlendPhotoKey> = {

  [normalize('X-Salada Express')]: 'queijo-classico',
  [normalize('X-Salada Caseiro')]: 'bacon-salada',
  [normalize('Smash Crispy')]: 'cebola-crocante',
  [normalize('X-Egg de Paleta')]: 'queijo-ovo',
  [normalize('Smash Triple')]: 'duplo-cheddar',
  [normalize('Smash BBQ')]: 'churrasco-rustico',
  [normalize('Smash Salad')]: 'salada-gergelim',
  [normalize('Smash Pickle')]: 'smash-picles',
  [normalize('Smash Cheddar')]: 'smash-cheddar',
  [normalize('X-Bacon de Chapa')]: 'x-bacon-chapa',
  [normalize('Smash Garlic')]: 'smash-alho',
  [normalize('X-Salada Popular')]: 'x-salada-fresco',
  [normalize('X-Salada de Bairro')]: 'x-salada-fresco',
  [normalize('X-Salada de Trailer')]: 'x-salada-fresco',
  // classic-sp
  [normalize('Z Deli (Classic)')]: 'classic-sp',
  [normalize('Pão com Carne (Standard)')]: 'cebola-queijo',
  [normalize('Meats (Paulo Yoller)')]: 'grelhado-artesanal',
  [normalize('Holy Burger (Original)')]: 'queijo-picles',
  [normalize('Tradi (Oráculo)')]: 'classic-sp',
  [normalize('Buzina (Standard)')]: 'queijo-cebola-brioche',
  [normalize('Guarita Burger')]: 'grelhado-salada',
  [normalize('St. Louis (NYC Style)')]: 'classic-sp',
  [normalize('Burger Joint (Cheeseburger)')]: 'classic-sp',
  [normalize('Blend de Paleta e Músculo')]: 'dianteiro-chapa',
  [normalize('Trio do Dianteiro')]: 'dianteiro-chapa',
  [normalize('Paleta e acém')]: 'caseiro-salada',
  [normalize('Acém, fraldinha e peito artesanal')]: 'dianteiro-chapa',

  // smash-classic
  [normalize('Bullguer (Standard)')]: 'smash-duplo-picles',
  [normalize('Cabana Burger (Smash)')]: 'smash-picles-brioche',
  [normalize('Shake Shack (ShackBurger)')]: 'smash-classic',
  [normalize("Culver's (Butter Burger)")]: 'smash-classic',
  [normalize('Holeman & Finch (Public Burger)')]: 'smash-classic',
  [normalize('Smash de acém e peito')]: 'smash-classic',

  // smash-double
  [normalize('In-N-Out (Double-Double)')]: 'smash-double',
  [normalize('Five Guys (Cheeseburger)')]: 'smash-double',
  [normalize("McDonald's (Big Mac)")]: 'smash-double',
  [normalize('Au Cheval (Single)')]: 'smash-double',
  [normalize('X-Salada Duplo')]: 'smash-double',

  // smash-bacon
  [normalize('Big Kahuna (Pulp Fiction)')]: 'smash-bacon',
  [normalize("Wendy's (Baconator)")]: 'smash-bacon',
  [normalize('Cupim Defumado')]: 'smash-bacon',

  // tall-bombom
  [normalize('Madero (Tradicional)')]: 'tall-bombom',
  [normalize('Lanchonete da Cidade (Bombom)')]: 'tall-bombom',
  [normalize('Bleecker Burger (Bleecker Black)')]: 'tall-bombom',
  [normalize('Peter Luger (Luger Burger)')]: 'tall-bombom',
  [normalize('Short Rib Burger')]: 'grelhado-pao-rustico',
  [normalize('Costela 12h')]: 'tall-bombom',
  [normalize('Brisket Blend')]: 'brisket-cebola',
  [normalize('Maminha Especial')]: 'maminha-grelhada',
  [normalize('Alcatra Premium')]: 'steakhouse-brioche',

  // flame-grill
  [normalize('Vinil Burger')]: 'flame-grill',
  [normalize('Underdog (Asado)')]: 'flame-grill',
  [normalize('Burger King (Whopper)')]: 'flame-grill',
  [normalize('Picanha Burger')]: 'flame-grill',
  [normalize('Fraldinha Red')]: 'pimenta-fresca',
  [normalize('Vazio Gaúcho')]: 'flame-grill',
  [normalize('Fraldinha e costela para grelha')]: 'flame-grill',
  [normalize('X-Salada Grill')]: 'flame-grill',

  // dry-aged
  [normalize('Minetta Tavern (Black Label)')]: 'dry-aged',
  [normalize('Dry Aged Burger')]: 'dry-aged',
  [normalize('Ribeye Burger')]: 'dry-aged',

  // smash-trufado
  [normalize('Emily (Emmy Burger)')]: 'smash-trufado',
  [normalize('The Spotted Pig (Roquefort Burger)')]: 'cogumelos-creme',

  // wagyu-prime
  [normalize('Angus Prime')]: 'wagyu-prime',
  [normalize('Wagyu A5 Style')]: 'wagyu-prime',
  [normalize('Shoulder Angus')]: 'wagyu-prime',
  [normalize('Acém e costela Angus')]: 'angus-gergelim',
  [normalize('Peito e coxão duro Angus')]: 'wagyu-prime',
};

type BlendImageInput = Pick<SuggestedBlend, 'name' | 'description' | 'fatRatio' | 'fatSource' | 'meats'>;

const RULES: Array<[RegExp, BlendPhotoKey]> = [
  [/\bjalapeno\b/, 'smash-jalapeno'],
  [/trufad|roquefort/, 'smash-trufado'],
  [/\b(egg|ovo)\b/, 'smash-egg'],
  [/oklahoma|ultra smash|smash onion|smash crispy/, 'smash-oklahoma'],
  [/bacon|\bbbq\b|defumad/, 'smash-bacon'],
  [/\b(double|triple|duplo)\b/, 'smash-double'],
  [/dry aged|ribeye/, 'dry-aged'],
  [/wagyu|angus/, 'wagyu-prime'],
  [/grill|grelha|asado|chama|picanha|fraldinha|vazio/, 'flame-grill'],
  [/costela|short rib|brisket|bombom|maminha|alcatra|mignon/, 'tall-bombom'],
  [/x salada/, 'smash-classic'],
  [/smash/, 'smash-classic'],
  [/paleta|dianteiro|musculo/, 'dianteiro-chapa'],
];

export function resolveBlendPhotoKey(blend: BlendImageInput): BlendPhotoKey {
  const normalizedName = normalize(blend.name);
  const exact = NEW_BLEND_MAP[normalizedName] ?? EXACT_BLEND_MAP[normalizedName];
  if (exact) return exact;

  const haystack = normalize(
    [
      blend.name,
      blend.description,
      blend.fatSource ?? '',
      ...blend.meats.map(meat => meat.name),
    ].join(' '),
  );

  for (const [pattern, key] of RULES) {
    if (pattern.test(haystack)) return key;
  }

  return 'classic-sp';
}
