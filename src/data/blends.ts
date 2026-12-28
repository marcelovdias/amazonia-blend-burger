import type { BlendOrigin, Recipe, SuggestedBlend } from "../../types";

const recipesByCategory: Record<string, SuggestedBlend[]> = {
    // 1. Famosos do Brasil (Blends de Referência)
    "Famosos do Brasil": [
        {
            name: "Z Deli (Classic)",
            description: "Blend complexo e equilibrado com 5 cortes, inspirado na famosa deli de SP.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 0.25 },
                { name: "Peito", ratio: 0.25 },
                { name: "Pescoço", ratio: 0.25 },
                { name: "Costela", ratio: 0.25 }
            ]

        },
        {
            name: "Bullguer (Standard)",
            description: "Simplicidade e qualidade. Blend de Angus certificado.",
            fatRatio: 0.20,
            fatSource: "Angus",
            meats: [
                { name: "Dianteiro Black Angus (Acém/Peito)", ratio: 1.0 }
            ]

        },
        {
            name: "Madero (Tradicional)",
            description: "Famoso pela maciez e simplicidade dos cortes nobres.",
            fatRatio: 0.15,
            fatSource: "Contrafilé",
            meats: [
                { name: "Fraldinha", ratio: 0.59 }, // ~0.50/0.85
                { name: "Contrafilé", ratio: 0.41 } // ~0.35/0.85
            ]

        },
        {
            name: "Pão com Carne (Standard)",
            description: "Blend equilibrado, perfeito para o dia a dia.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 0.50 },
                { name: "Peito", ratio: 0.25 },
                { name: "Fraldinha", ratio: 0.25 }
            ]

        },
        {
            name: "Meats (Paulo Yoller)",
            description: "Blend potente com pescoço.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 0.75 },
                { name: "Peito", ratio: 0.125 },
                { name: "Pescoço", ratio: 0.125 }
            ]

        },
        {
            name: "Holy Burger (Original)",
            description: "Suculento, clássico e com gordura na medida.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 0.50 },
                { name: "Peito", ratio: 0.25 },
                { name: "Costela", ratio: 0.25 }
            ]

        },
        {
            name: "Cabana Burger (Smash)",
            description: "Smash de luxo com Wagyu.",
            fatRatio: 0.25,
            fatSource: "Wagyu",
            meats: [
                { name: "Dianteiro Wagyu", ratio: 1.0 }
            ]

        },
        {
            name: "Big Kahuna (Pulp Fiction)",
            description: "O hambúrguer havaiano com um toque de bacon.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 0.625 },
                { name: "Peito", ratio: 0.25 },
                { name: "Bacon", ratio: 0.125 }
            ]

        },
        {
            name: "Tradi (Oráculo)",
            description: "Blend tradicional e saboroso.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 0.625 },
                { name: "Peito", ratio: 0.375 }
            ]

        },
        {
            name: "Buzina (Standard)",
            description: "Eleito um dos melhores de SP, simples e correto.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 0.50 },
                { name: "Peito", ratio: 0.50 }
            ]

        },
        {
            name: "Guarita Burger",
            description: "Combinação clássica de acém e fraldinha.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 0.625 },
                { name: "Fraldinha", ratio: 0.375 }
            ]

        },
        {
            name: "Vinil Burger",
            description: "Grelhado na chama giratória.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 0.75 },
                { name: "Peito", ratio: 0.25 }
            ]

        },
        {
            name: "St. Louis (NYC Style)",
            description: "Estilo Nova York, com foco no sabor do peito.",
            fatRatio: 0.25,
            fatSource: "Peito",
            meats: [
                { name: "Peito", ratio: 0.53 },
                { name: "Acém", ratio: 0.47 }
            ]

        },
        {
            name: "Lanchonete da Cidade (Bombom)",
            description: "O clássico 'Bombom', alto e suculento.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Miolo de Alcatra", ratio: 1.0 }
            ]

        },
        {
            name: "Underdog (Asado)",
            description: "Rústico e intenso, estilo parrillada.",
            fatRatio: 0.30,
            fatSource: "Costela",
            meats: [
                { name: "Costela", ratio: 0.57 },
                { name: "Vazio (Fraldinha)", ratio: 0.43 }
            ]

        }
    ],

    // 2. Premium (Angus/Wagyu/Cortes Nobres)
    "Premium": [
        {
            name: "Angus Prime",
            description: "O supra-sumo do Angus.",
            fatRatio: 0.20,
            fatSource: "Angus",
            meats: [
                { name: "Peito de Angus", ratio: 1.0 }
            ]

        },
        {
            name: "Wagyu A5 Style",
            description: "Luxo absoluto com marmoreio intenso.",
            fatRatio: 0.30,
            fatSource: "Wagyu",
            meats: [
                { name: "Acém/Peito Wagyu", ratio: 1.0 }
            ]

        },
        {
            name: "Short Rib Burger",
            description: "Sabor profundo de costela nobre.",
            fatRatio: 0.25,
            fatSource: "Peito",
            meats: [
                { name: "Short Rib (Acém c/ Osso Limpo)", ratio: 1.0 }
            ]

        },
        {
            name: "Ribeye Burger",
            description: "Sabor de churrasco no burger (Noix).",
            fatRatio: 0.20,
            fatSource: "Costela",
            meats: [
                { name: "Noix (Filé de Costela)", ratio: 1.0 }
            ]

        },
        {
            name: "Picanha Burger",
            description: "O preferido dos brasileiros.",
            fatRatio: 0.20,
            fatSource: "Picanha",
            meats: [
                { name: "Picanha (Carne)", ratio: 1.0 }
            ]

        },
        {
            name: "Costela 12h",
            description: "Rico em colágeno e sabor.",
            fatRatio: 0.30,
            fatSource: "Costela",
            meats: [
                { name: "Costela Janela", ratio: 1.0 }
            ]

        },
        {
            name: "Brisket Blend",
            description: "Peito bovino de alta qualidade.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Peito (Brisket)", ratio: 0.75 },
                { name: "Acém", ratio: 0.25 }
            ]

        },
        {
            name: "Dry Aged Burger",
            description: "Notas de nozes e maturação.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Carne Maturada (Dry Aged)", ratio: 0.75 },
                { name: "Acém", ratio: 0.25 }
            ]

        },
        {
            name: "Maminha Especial",
            description: "Corte macio e de sabor suave.",
            fatRatio: 0.15,
            fatSource: "Peito",
            meats: [
                { name: "Maminha", ratio: 1.0 }
            ]

        },
        {
            name: "Alcatra Premium",
            description: "Textura macia, enriquecida com Suet.",
            fatRatio: 0.20,
            fatSource: "Rins (Suet)",
            meats: [
                { name: "Alcatra", ratio: 1.0 }
            ]

        },
        {
            name: "Fraldinha Red",
            description: "Fraldinha limpa e vermelha.",
            fatRatio: 0.15,
            fatSource: "Fraldinha",
            meats: [
                { name: "Fraldinha", ratio: 1.0 }
            ]

        },
        {
            name: "Shoulder Angus",
            description: "Raquete: o corte da moda.",
            fatRatio: 0.20,
            fatSource: "Angus",
            meats: [
                { name: "Raquete (Shoulder) Angus", ratio: 1.0 }
            ]

        },
        {
            name: "Cupim Defumado",
            description: "Sabor exótico e gorduroso.",
            fatRatio: 0.30,
            fatSource: "Peito",
            meats: [
                { name: "Cupim", ratio: 0.71 },
                { name: "Acém", ratio: 0.29 }
            ]

        },
        {
            name: "Vazio Gaúcho",
            description: "A fraldinha do sul, sabor ferroso.",
            fatRatio: 0.25,
            fatSource: "Costela",
            meats: [
                { name: "Vazio (Fraldinha)", ratio: 1.0 }
            ]

        },
        {
            name: "Filé Mignon & Bacon",
            description: "Maciez extrema com sabor defumado.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Filé Mignon", ratio: 0.875 },
                { name: "Bacon", ratio: 0.125 }
            ]

        }
    ],

    // 3. Smash (Técnicos para Prensagem)
    "Smash": [
        {
            name: "Ultra Smash",
            description: "Técnica de Oklahoma. Carne pressionada com cebola na chapa.",
            fatRatio: 0.25,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 0.67 },
                { name: "Fraldinha", ratio: 0.33 }
            ],
            sides: ["Picles de Pepino", "Cerveja Lager"]

        },
        {
            name: "Smash Onion",
            description: "Clássico com cebola.",
            fatRatio: 0.30,
            fatSource: "Peito",
            meats: [
                { name: "Peito", ratio: 0.57 },
                { name: "Acém", ratio: 0.43 }
            ]

        },
        {
            name: "Smash Bacon",
            description: "Bacon moído na massa para sabor defumado.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 0.75 },
                { name: "Bacon", ratio: 0.25 }
            ]

        },
        {
            name: "Smash Cheddar",
            description: "Simples, gorduroso e perfeito para queijo.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 1.0 }
            ]

        },
        {
            name: "Smash Salad",
            description: "Leve e saboroso.",
            fatRatio: 0.25,
            fatSource: "Peito",
            meats: [
                { name: "Fraldinha", ratio: 0.53 },
                { name: "Peito", ratio: 0.47 }
            ]

        },
        {
            name: "Smash BBQ",
            description: "Defumado e intenso, ideal para churrasco.",
            fatRatio: 0.30,
            fatSource: "Costela",
            meats: [
                { name: "Costela", ratio: 0.57 },
                { name: "Acém", ratio: 0.43 }
            ]

        },
        {
            name: "Smash Jalapeño",
            description: "Picante e equilibrado.",
            fatRatio: 0.25,
            fatSource: "Peito",
            meats: [
                { name: "Peito", ratio: 0.53 },
                { name: "Fraldinha", ratio: 0.47 }
            ]

        },
        {
            name: "Smash Trufado",
            description: "Aroma e sabor sofisticado.",
            fatRatio: 0.20,
            fatSource: "Angus",
            meats: [
                { name: "Dianteiro Angus", ratio: 1.0 }
            ]

        },
        {
            name: "Smash Garlic",
            description: "Para os amantes de alho.",
            fatRatio: 0.25,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 0.67 },
                { name: "Peito", ratio: 0.33 }
            ]

        },
        {
            name: "Smash Crispy",
            description: "Foco na crostinha (Maillard).",
            fatRatio: 0.30,
            fatSource: "Peito",
            meats: [
                { name: "Peito", ratio: 0.57 },
                { name: "Costela", ratio: 0.43 }
            ]

        },
        {
            name: "Smash Pickle",
            description: "Fraldinha para um sabor diferenciado.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Fraldinha", ratio: 1.0 }
            ]

        },
        {
            name: "Smash Double",
            description: "Equilíbrio para empilhar dois hambúrgueres.",
            fatRatio: 0.25,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 0.67 },
                { name: "Peito", ratio: 0.33 }
            ]

        },
        {
            name: "Smash Triple",
            description: "Estrutura para três carnes sem desmanchar.",
            fatRatio: 0.25,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 0.67 },
                { name: "Peito", ratio: 0.33 }
            ]

        },
        {
            name: "Smash Egg",
            description: "Combinação clássica de breakfast.",
            fatRatio: 0.25,
            fatSource: "Peito",
            meats: [
                { name: "Fraldinha", ratio: 0.67 },
                { name: "Peito", ratio: 0.33 }
            ]

        },
        {
            name: "Smash Classic",
            description: "O trio infalível dos smashes.",
            fatRatio: 0.25,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 0.47 },
                { name: "Peito", ratio: 0.27 },
                { name: "Fraldinha", ratio: 0.26 }
            ]

        }
    ],

    // 4. Custo-Benefício (X-Salada e Variações)
    "Custo-Benefício": [
        {
            name: "X-Salada Clássico",
            family: "X-Salada",
            description: "A receita campeã das lanchonetes.",
            fatRatio: 0.30,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 1.0 }
            ]

        },
        {
            name: "X-Salada Econômico",
            family: "X-Salada",
            description: "Cortes baratos que entregam sabor.",
            fatRatio: 0.30,
            fatSource: "Bovina",
            meats: [
                { name: "Acém", ratio: 0.71 },
                { name: "Retalho", ratio: 0.29 }
            ]

        },
        {
            name: "X-Salada Popular",
            family: "X-Salada",
            description: "O clássico 'carne de segunda' bem feito.",
            fatRatio: 0.25,
            fatSource: "Peito",
            meats: [
                { name: "Peito", ratio: 0.53 },
                { name: "Acém", ratio: 0.47 }
            ]

        },
        {
            name: "X-Salada de Bairro",
            family: "X-Salada",
            description: "Sabor nostálgico.",
            fatRatio: 0.30,
            fatSource: "Bovina",
            meats: [
                { name: "Acém", ratio: 0.86 },
                { name: "Peito", ratio: 0.14 }
            ]

        },
        {
            name: "X-Salada Artesanal",
            family: "X-Salada",
            description: "Versão gourmetizada do clássico.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Fraldinha", ratio: 0.625 },
                { name: "Acém", ratio: 0.375 }
            ]

        },
        {
            name: "X-Salada Duplo",
            family: "X-Salada",
            description: "Dois hambúrgueres para fome grande.",
            fatRatio: 0.30,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 1.0 }
            ]

        },
        {
            name: "X-Salada Kids",
            family: "X-Salada",
            description: "Suave e bem passado.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 1.0 }
            ]

        },
        {
            name: "X-Salada Grill",
            family: "X-Salada",
            description: "Feito na grelha.",
            fatRatio: 0.25,
            fatSource: "Peito",
            meats: [
                { name: "Peito", ratio: 0.53 },
                { name: "Costela", ratio: 0.47 }
            ]

        },
        {
            name: "X-Salada Caseiro",
            family: "X-Salada",
            description: "Com um toque de bacon.",
            fatRatio: 0.15,
            fatSource: "Peito",
            meats: [
                { name: "Patinho", ratio: 0.82 },
                { name: "Bacon", ratio: 0.18 }
            ]

        },
        {
            name: "X-Salada de Trailer",
            family: "X-Salada",
            description: "Gorduroso e saboroso.",
            fatRatio: 0.30,
            fatSource: "Costela",
            meats: [
                { name: "Acém", ratio: 0.71 },
                { name: "Peito", ratio: 0.29 }
            ]

        },
        {
            name: "X-Salada de Padaria",
            family: "X-Salada",
            description: "Simples e rápido.",
            fatRatio: 0.25,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 0.67 },
                { name: "Peito", ratio: 0.33 }
            ]

        },
        {
            name: "X-Salada Express",
            family: "X-Salada",
            description: "Para produção em massa.",
            fatRatio: 0.30,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 1.0 }
            ]

        },
        {
            name: "X-Bacon de Chapa",
            origin: "house",
            description: "Sugestão de blend de acém com bacon incorporado à carne.",
            fatRatio: 0.15,
            meats: [
                { name: "Acém", ratio: 0.85 },
                { name: "Bacon", ratio: 0.15 }
            ]
        },
        {
            name: "X-Egg de Paleta",
            origin: "house",
            description: "Sugestão de blend de paleta e acém para servir com ovo na montagem.",
            fatRatio: 0.20,
            meats: [
                { name: "Paleta", ratio: 0.60 },
                { name: "Acém", ratio: 0.40 }
            ]
        },
        {
            name: "Blend de Paleta e Músculo",
            origin: "house",
            description: "Sugestão de blend econômico com predominância de paleta.",
            fatRatio: 0.20,
            meats: [
                { name: "Paleta", ratio: 0.75 },
                { name: "Músculo", ratio: 0.25 }
            ]
        },
        {
            name: "Trio do Dianteiro",
            origin: "house",
            description: "Sugestão de blend de acém, peito e pescoço para hambúrguer de chapa.",
            fatRatio: 0.25,
            meats: [
                { name: "Acém", ratio: 0.50 },
                { name: "Peito", ratio: 0.30 },
                { name: "Pescoço", ratio: 0.20 }
            ]
        }
    ],

    // 5. Famosos do Mundo (Blends Icônicos)
    "Famosos do Mundo": [
        {
            name: "Shake Shack (ShackBurger)",
            description: "O blend mais famoso de NY (Sirloin/Chuck/Brisket).",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Sirloin (Alcatra)", ratio: 0.50 },
                { name: "Chuck (Acém)", ratio: 0.25 },
                { name: "Brisket (Peito)", ratio: 0.25 }
            ],
            citations: [{ title: "Serious Eats", uri: "https://www.seriouseats.com/the-burger-lab-the-fake-shack-how-to-make-shake-shack-burger" }]

        },
        {
            name: "In-N-Out (Double-Double)",
            description: "O sabor da costa oeste (Chuck).",
            fatRatio: 0.40,
            fatSource: "Retalho Dianteiro",
            meats: [
                { name: "Chuck (Acém)", ratio: 1.0 }
            ]

        },
        {
            name: "Five Guys (Cheeseburger)",
            description: "Simples, fresco e sem frescura.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Chuck (Acém)", ratio: 0.625 },
                { name: "Brisket (Peito)", ratio: 0.375 }
            ]

        },
        {
            name: "Burger King (Whopper)",
            description: "Grelhado no fogo.",
            fatRatio: 0.25,
            fatSource: "Bovina",
            meats: [
                { name: "Dianteiro Bovina", ratio: 1.0 }
            ]

        },
        {
            name: "McDonald's (Big Mac)",
            description: "O clássico dos clássicos.",
            fatRatio: 0.20,
            fatSource: "Bovina",
            meats: [
                { name: "Dianteiro Bovina", ratio: 1.0 }
            ]

        },
        {
            name: "Wendy's (Baconator)",
            description: "Nunca congelado.",
            fatRatio: 0.25,
            fatSource: "Bovina",
            meats: [
                { name: "Dianteiro Fresco", ratio: 1.0 }
            ]

        },
        {
            name: "Culver's (Butter Burger)",
            description: "O famoso Butter Burger.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Sirloin (Alcatra)", ratio: 0.40 },
                { name: "Chuck (Acém)", ratio: 0.40 },
                { name: "Plate (Ponta de Agulha)", ratio: 0.20 }
            ]

        },
        {
            name: "Minetta Tavern (Black Label)",
            description: "Lendário, caro e maturado.",
            fatRatio: 0.20,
            fatSource: "Peito (Estimado)",
            meats: [
                { name: "Dry Aged Ribeye", ratio: 0.40 },
                { name: "Brisket", ratio: 0.30 },
                { name: "Short Rib", ratio: 0.30 }
            ]

        },
        {
            name: "Emily (Emmy Burger)",
            description: "Maturação a seco potente.",
            fatRatio: 0.25,
            fatSource: "Peito",
            meats: [
                { name: "Dry Aged Chuck", ratio: 1.0 }
            ]

        },
        {
            name: "Bleecker Burger (Bleecker Black)",
            description: "O melhor de Londres.",
            fatRatio: 0.30,
            fatSource: "Peito",
            meats: [
                { name: "Carne Maturada", ratio: 0.86 },
                { name: "Black Pudding", ratio: 0.14 }
            ]

        },
        {
            name: "Au Cheval (Single)",
            description: "O melhor burger de Chicago.",
            fatRatio: 0.25,
            fatSource: "Wagyu",
            meats: [
                { name: "Prime Rib", ratio: 0.67 },
                { name: "Wagyu", ratio: 0.33 }
            ]

        },
        {
            name: "Peter Luger (Luger Burger)",
            description: "Da famosa steakhouse de NY.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Dry Aged Chuck/Sirloin", ratio: 1.0 }
            ]

        },
        {
            name: "Burger Joint (Cheeseburger)",
            description: "Escondido e delicioso.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Acém", ratio: 0.625 },
                { name: "Peito", ratio: 0.375 }
            ]

        },
        {
            name: "Holeman & Finch (Public Burger)",
            description: "O hambúrguer das 22h.",
            fatRatio: 0.20,
            fatSource: "Peito",
            meats: [
                { name: "Brisket (Peito)", ratio: 0.50 },
                { name: "Chuck (Acém)", ratio: 0.50 }
            ]

        },
        {
            name: "The Spotted Pig (Roquefort Burger)",
            description: "Receita de referência da base local com peito, acém e short rib.",
            fatRatio: 0,
            meats: [
                { name: "Brisket (Peito)", ratio: 0.40 },
                { name: "Chuck (Acém)", ratio: 0.35 },
                { name: "Short Rib (Acém c/ Osso Limpo)", ratio: 0.25 }
            ]
        }
    ]
};


// Proporções dos cortes adaptadas para a calculadora, que adiciona gordura separadamente.
const researchedBlends: Record<string, SuggestedBlend[]> = {
    "Premium": [
        {
            name: "Fraldinha e costela para grelha",
            description: "Adaptação de uma combinação para hambúrguer alto: 70% fraldinha e 30% costela entre os cortes. Gordura adicionada ajustável na calculadora.",
            fatRatio: 0.20,
            meats: [{ name: "Fraldinha", ratio: 0.70 }, { name: "Costela", ratio: 0.30 }],
            sourceUrl: "https://myminerva.minervafoods.com/en/smash-or-tall-and-juicy-what-changes-when-choosing-the-blend/"
        },
        {
            name: "Acém e costela Angus",
            description: "Adaptação da receita com partes iguais de acém e costela e 20% de gordura de costela adicionada.",
            fatRatio: 0.20, fatSource: "Costela",
            meats: [{ name: "Acém", ratio: 0.50 }, { name: "Costela", ratio: 0.50 }],
            sourceUrl: "https://carneanguscertificada.com.br/extranet/upload/Angus-2018.06.07-13.10.35.pdf"
        },
        {
            name: "Peito e coxão duro Angus",
            description: "Adaptação da receita com partes iguais de peito e coxão duro e 20% de gordura de peito adicionada.",
            fatRatio: 0.20, fatSource: "Peito",
            meats: [{ name: "Peito", ratio: 0.50 }, { name: "Coxão duro", ratio: 0.50 }],
            sourceUrl: "https://carneanguscertificada.com.br/extranet/upload/Angus-2018.06.07-13.10.35.pdf"
        }
    ],
    "Smash": [
        {
            name: "Smash de acém e peito",
            description: "Adaptação para smash com 70% acém e 30% peito entre os cortes. Gordura adicionada ajustável na calculadora.",
            fatRatio: 0.20,
            meats: [{ name: "Acém", ratio: 0.70 }, { name: "Peito", ratio: 0.30 }],
            sourceUrl: "https://myminerva.minervafoods.com/en/smash-or-tall-and-juicy-what-changes-when-choosing-the-blend/"
        }
    ],
    "Custo-Benefício": [
        {
            name: "Paleta e acém",
            description: "Adaptação com 60% paleta e 40% acém entre os cortes. Gordura adicionada ajustável na calculadora.",
            fatRatio: 0.20,
            meats: [{ name: "Paleta", ratio: 0.60 }, { name: "Acém", ratio: 0.40 }],
            sourceUrl: "https://www.unileverfoodsolutions.com.br/dicas-e-servicos/seu-negocio/blend-para-hamburguer.html"
        },
        {
            name: "Acém, fraldinha e peito artesanal",
            description: "Adaptação com 50% acém, 30% fraldinha e 20% peito entre os cortes. Gordura adicionada ajustável na calculadora.",
            fatRatio: 0.20,
            meats: [{ name: "Acém", ratio: 0.50 }, { name: "Fraldinha", ratio: 0.30 }, { name: "Peito", ratio: 0.20 }],
            sourceUrl: "https://www.unileverfoodsolutions.com.br/dicas-e-servicos/seu-negocio/blend-para-hamburguer.html"
        }
    ]
};

type CatalogBlend = SuggestedBlend & { origin: BlendOrigin };

export const LOCAL_BLENDS: Record<string, CatalogBlend[]> = Object.fromEntries(
    Object.entries(recipesByCategory).map(([category, blends]) => {
        const origin = category.startsWith("Famosos") ? "inspired" : "reference";
        return [category, [...blends, ...(researchedBlends[category] ?? [])].map(blend => ({ ...blend, fatRatio: Math.max(0.18, Math.min(0.4, blend.fatRatio)), origin: blend.origin ?? origin }))];
    })
);

export const BLEND_ORIGIN_LABELS: Record<BlendOrigin, string> = {
    house: "Receita da casa",
    reference: "Referência",
    inspired: "Inspirada em"
};

export function getRecipeOrigin(recipe: Recipe): BlendOrigin {
    if (recipe.origin) return recipe.origin;
    if (recipe.source === "custom") return "house";
    const catalog = Object.values(LOCAL_BLENDS).flat().find(blend => blend.name === recipe.name);
    return catalog?.origin ?? (recipe.source ? "reference" : "house");
}
