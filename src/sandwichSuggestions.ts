export type SandwichSuggestion = { description: string; amounts: Record<string, number>; discs: number; source?: string; label: string };

/** Quantities are editable estimates, not claims about a restaurant's recipe. */
export function sandwichSuggestion(name: string): SandwichSuggestion {
  const text = name.toLocaleLowerCase('pt-BR');
  const base = { pao: 1, queijo: 1, alface: 0, tomate: 0, cebola: 0, picles: 0, bacon: 0, ovo: 0, molho: 0, 'sugestao-cogumelos': 0, 'sugestao-jalapeno': 0, 'sugestao-pepperoni': 0, 'sugestao-black-pudding': 0 };
  const named: Array<[string, string, string, Record<string, number>, number]> = [
    ['bullguer (standard)', 'Pão brioche, carne e queijo prato', 'https://bullguer.com/', {}, 1],
    ['madero (tradicional)', 'Pão crocante, carne, cheddar, alface, tomate e maionese', 'https://master.restaurantemadero.com.br/assets/site/arquivos/M-BGR_Cardapio-CGH_PT-221024.pdf', { alface: 15, tomate: 30, molho: 20 }, 1],
    ["mcdonald's (big mac)", 'Pão com gergelim, dois discos, queijo, alface, cebola, picles e molho especial', 'https://www.mcdonalds.com.br/cardapio/sanduiches-de-carne-bovina/big-mac', { alface: 15, cebola: 10, picles: 2, molho: 20 }, 2],
    ['burger king (whopper)', 'Pão com gergelim, carne, queijo, alface, tomate, cebola, picles, maionese e ketchup', 'https://www.burgerking.com.br/cardapio/whopper', { alface: 15, tomate: 30, cebola: 10, picles: 2, molho: 25 }, 1],
    ["wendy's (baconator)", 'Pão de batata, dois discos, queijo, bacon, ketchup e maionese', 'https://www.wendys.com/fresh-beef', { queijo: 2, bacon: 6, molho: 25 }, 2],
    ["culver's (butter burger)", 'Pão tostado com manteiga, carne e queijo', 'https://culvers.com/menu/butterburgers/butterburger-cheese', {}, 1],
    ['shake shack (shackburger)', 'Pão de batata tostado, carne, queijo, alface, tomate e molho', 'https://shakeshack.com/blog/local-news/shake-shackr-arrives-in-seouls-gangnam-district-friday-july-22nd', { alface: 15, tomate: 30, molho: 20 }, 1],
    ['five guys (cheeseburger)', 'Pão com gergelim, dois discos e queijo; complementos escolhidos à parte', 'https://www.fiveguys.com/menu/Burgers/', { queijo: 2 }, 2],
    ['holy burger (original)', 'Pão preto com gergelim, carne, cheddar, cebola caramelizada, bacon e maionese', 'https://vejasp.abril.com.br/coluna/delicia-de-conta/comer-e-beber-2024-comidinhas-melhor-hamburguer-holy-burger/', { cebola: 20, bacon: 2, molho: 20 }, 1],
    ['cabana burger (smash)', 'Pão da casa, carne smash, queijo americano, alface, tomate e molho', 'https://alphavilletenisclube.com.br/files/servicos/cardapio%20cabana.pdf', { alface: 15, tomate: 30, molho: 20 }, 1],
    ['au cheval (single)', 'Pão tostado, dois discos, cheddar, picles e molho de mostarda com maionese', 'https://www.ift.org/food-technology-magazine/betting-on-the-sandwich', { queijo: 2, picles: 2, molho: 20 }, 2],
    ['minetta tavern (black label)', 'Pão brioche, carne e cebola caramelizada; queijo é opcional', 'https://www.mikeeatsnycburgers.com/reviews/minetta-tavern', { queijo: 0, cebola: 20 }, 1],
    ['holeman & finch (public burger)', 'Pão tostado, dois discos, queijo, picles e cebola roxa', 'https://www.youtube.com/watch?v=MPQ3ox9IxLc', { queijo: 2, picles: 2, cebola: 10 }, 2],
    ['tradi (oráculo)', 'Pão branco, carne e creme de cheddar inglês com pepperoni moído', 'https://ohamburguerperfeito.com.br/2018/08/acao-entre-hamburguerias-une-2-dos-mais-famosos-burgers-do-brasil-aproveitetudo.html', { queijo: 1, 'sugestao-pepperoni': 20 }, 1],
    ['bleecker burger (bleecker black)', 'Pão, dois discos, queijo americano, molho especial e black pudding', 'https://www.eater.com/video/2017/5/8/15562234/bleecker-black-burger-london-meat-show-video', { queijo: 2, molho: 20, 'sugestao-black-pudding': 30 }, 2],
    ['lanchonete da cidade (bombom)', 'Pão, carne e molho de tomate; queijo e outros acompanhamentos são opcionais', 'https://ohamburguerperfeito.com.br/2010/06/bombom-lanchonete-da-cidade.html', { queijo: 0, molho: 25 }, 1],
  ];
  const match = named.find(([key]) => text === key);
  if (match) return { description: match[1], source: match[2], amounts: { ...base, ...match[3] }, discs: match[4], label: 'Ingredientes consultados na fonte; quantidades estimadas' };
  const illustrated: Record<string, [string, Record<string, number>, number]> = {
    'x-salada clássico': ['Pão, carne, queijo, alface e tomate', { alface: 15, tomate: 30 }, 1],
    'smash double': ['Pão, dois discos, cheddar e picles', { queijo: 2, picles: 2 }, 2],
    'smash bacon': ['Pão, carne, cheddar e bacon', { bacon: 2 }, 1],
    'smash egg': ['Pão, carne, queijo e ovo', { ovo: 1 }, 1],
    'brisket blend': ['Pão, carne, queijo e cebola', { cebola: 20 }, 1],
    'smash trufado': ['Pão, carne, queijo e cogumelos', { 'sugestao-cogumelos': 30 }, 1],
    'smash jalapeño': ['Pão, carne, queijo e jalapeño', { 'sugestao-jalapeno': 10 }, 1],
    'smash crispy': ['Pão, carne, queijo e cebola crocante', { cebola: 20 }, 1],
    'smash bbq': ['Pão, carne, queijo, bacon e molho barbecue', { bacon: 2, molho: 20 }, 1],
    'smash pickle': ['Pão, carne, queijo e picles', { picles: 2 }, 1],
    'x-salada artesanal': ['Pão, carne, queijo, alface, tomate e cebola', { alface: 15, tomate: 30, cebola: 10 }, 1],
    'ribeye burger': ['Pão rústico, carne e queijo', {}, 1],
    'smash onion': ['Pão, carne, queijo e cebola', { cebola: 20 }, 1],
    'x-salada caseiro': ['Pão, carne, queijo, alface, tomate e maionese', { alface: 15, tomate: 30, molho: 20 }, 1],
  };
  const variant = illustrated[text];
  if (variant) return { description: variant[0], amounts: { ...base, ...variant[1] }, discs: variant[2], label: 'Sugestão editável do aplicativo; não é receita oficial' };
  const amounts = { ...base, alface: 15, tomate: 30, molho: 20 };
  if (text.includes('bacon')) amounts.bacon = 2;
  if (text.includes('egg') || text.includes('ovo')) amounts.ovo = 1;
  if (text.includes('onion') || text.includes('cebola')) amounts.cebola = 20;
  if (text.includes('pickle') || text.includes('picles')) amounts.picles = 2;
  const discs = text.includes('triple') ? 3 : text.includes('double') || text.includes('duplo') ? 2 : 1;
  return { description: `Pão, ${discs} ${discs === 1 ? 'disco' : 'discos'}, queijo, alface, tomate e molho${amounts.bacon ? ', bacon' : ''}${amounts.ovo ? ', ovo' : ''}${amounts.cebola ? ', cebola' : ''}${amounts.picles ? ', picles' : ''}.`, amounts, discs, label: 'Sugestão editável do aplicativo; não é receita oficial' };
}
