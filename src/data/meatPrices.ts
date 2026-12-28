/**
 * Base de dados técnica de preços médios para cortes de carne (R$/kg)
 * Estes valores são utilizados como sugestão inicial e podem ser
 * carregados automaticamente ao selecionar um blend.
 */
export const DEFAULT_MEAT_PRICES: Record<string, number> = {
    // Cortes do Dianteiro (Mais comuns em blends)
    "Acém": 28.50,
    "Acém Limpo": 32.90,
    "Peito": 26.90,
    "Peito Limpo": 31.50,
    "Pescoço": 24.50,
    "Costela": 24.00,
    "Chuck (Acém)": 29.90,
    "Brisket (Peito)": 32.50,
    "Peito (Brisket)": 32.50,
    "Ponta de Agulha": 26.00,
    "Fraldinha": 38.90,
    "Vazio (Fraldinha)": 39.50,
    "Paleta": 26.50,
    "Músculo": 25.90,

    // Cortes Especiais e Nobres
    "Contrafilé": 48.90,
    "Alcatra": 42.50,
    "Miolo de Alcatra": 44.90,
    "Picanha (Carne)": 69.90,
    "Maminha": 41.00,
    "Filé Mignon": 75.00,
    "Noix (Filé de Costela)": 52.00,
    "Ribeye": 55.00,
    "Prime Rib": 65.00,
    "Raquete (Shoulder) Angus": 46.00,
    "Cupim": 34.00,
    "Short Rib (Acém c/ Osso Limpo)": 48.00,

    // Blends e Carne Premium
    "Angus": 45.00,
    "Peito de Angus": 48.00,
    "Dianteiro Black Angus (Acém/Peito)": 42.00,
    "Dianteiro Wagyu": 95.00,
    "Acém/Peito Wagyu": 98.00,
    "Carne Maturada (Dry Aged)": 120.00,
    "Dry aged Ribeye": 135.00,

    // Outros
    "Bacon": 35.00,
    "Gordura Animal": 15.00,
    "Retalho": 18.00,
    "Retalho Dianteiro": 19.50,
    "Dianteiro Bovina": 26.00,
    "Dianteiro Fresco": 27.50,
    "Black Pudding": 45.00,
};

/**
 * Busca o preço de um corte na base de dados, com fallback para um valor genérico.
 */
export const getPriceForMeat = (meatName: string): number => {
    // Normalização simples para busca (remover espaços extras e converter para minúsculas pode ser útil, 
    // mas aqui mantemos o padrão das chaves para maior precisão técnica)
    return DEFAULT_MEAT_PRICES[meatName] || 35.00;
};
