import { BurgerSize } from '../types';

export const BURGER_SIZES: BurgerSize[] = [
  { id: 'smash-s', label: 'Ultra Smash', weight: 60, description: 'Crocante e fino', icon: 'fas fa-circle text-[8px]' },
  { id: 'smash-m', label: 'Smash Std', weight: 80, description: 'O clássico smash', icon: 'fas fa-circle text-[10px]' },
  { id: 'smash-l', label: 'Big Smash', weight: 90, description: 'Smash suculento', icon: 'fas fa-circle text-[12px]' },
  { id: 'std-s', label: 'Standard S', weight: 110, description: 'Ideal para combos', icon: 'fas fa-hamburger text-[12px]' },
  { id: 'std-m', label: 'Standard M', weight: 130, description: 'Peso comercial', icon: 'fas fa-hamburger text-[14px]' },
  { id: 'std-l', label: 'Standard L', weight: 140, description: 'Equilíbrio ideal', icon: 'fas fa-hamburger text-[16px]' },
  { id: 'artisan', label: 'Artesanal', weight: 150, description: 'O mais vendido', icon: 'fas fa-hamburger text-[18px]' },
  { id: 'premium', label: 'Premium', weight: 180, description: 'Burger de respeito', icon: 'fas fa-hamburger text-[20px]' },
  { id: 'heavy', label: 'Heavy Weight', weight: 200, description: 'Para grandes fomes', icon: 'fas fa-hamburger text-[24px]' },
  { id: 'monster', label: 'Monster', weight: 220, description: 'O gigante', icon: 'fas fa-hamburger text-[28px]' },
];

export const BLEND_CATEGORIES = [
  "Clássicos", "Smash", "Premium (Angus/Wagyu)", "Custo-Benefício", "Famosos (Brasil/Mundo)"
];

// Preços sugeridos baseados em pesquisa de mercado (R$ por unidade)
// Fonte: Pesquisa realizada em fevereiro de 2026 em supermercados e atacados brasileiros
export const SUGGESTED_PRICES: Record<number, number> = {
  60: 1.50,   // Ultra Smash - baseado em produtos tipo Texas Burger
  80: 2.00,   // Smash Std
  90: 2.50,   // Big Smash
  110: 3.00,  // Standard S
  130: 3.50,  // Standard M
  140: 4.00,  // Standard L
  150: 5.00,  // Artesanal - baseado em marcas como Seara Gourmet
  180: 6.50,  // Premium - baseado em Maturatta e Perdigão Na Brasa
  200: 7.50,  // Heavy Weight
  220: 8.50,  // Monster
};

