# Análise das referências para o app Amazônia Blend Burger

## Resultado da consulta

As nove páginas foram consultadas. O navegador apresentou erro de certificado na página da EPTV, cujo texto foi conferido pela consulta web. As demais abriram no navegador. A ficha do Google Play foi consultada sem instalar o aplicativo. A página Tools do Time for Burgers e as três ferramentas vinculadas foram examinadas pelo conteúdo disponível.

## Referências e oportunidades

| Página | O que oferece | Aplicação sugerida |
| --- | --- | --- |
| [Chef de Gaveta](https://chefdegaveta.com/calculadora/noite-do-hamburguer) | Quantidade de convidados, atalhos, lista agrupada, checklist salvo, cópia e compartilhamento. | Modo evento opcional com lista de compras marcável. Usar consumo editável por pessoa. |
| [Lucrey](https://lucrey.com.br/calculadora/preco-hamburguer) | Custos do lanche montado, embalagem, margem e explicação da fórmula, com atenção ao delivery. | Ampliar a precificação para adicionais e taxas por canal. Mostrar a composição do preço. |
| [FollowNews](https://www.follownews.com.br/ferramentas/calculadora-hamburguer) | Peso, quantidade, opção de bacon, lista de cortes e imagem para compartilhar. | Oferecer atalhos de peso e uma ficha compartilhável. Permitir alterar proporções em vez de fixar a mistura. |
| [EPTV](https://redeglobo.globo.com/sp/eptv/Super-Mega-Burguer/noticia/como-calcular-a-quantidade-de-ingredientes-para-o-hamburguer.ghtml) | Estimativa por convidado, distinção entre smash e tradicional, queijo, pão e acompanhamentos. | Permitir ajustar consumo, tamanho e complementos. Tratar as médias como estimativas. |
| [Aliber Foods](https://www.aliberfoods.com.br/calculadora) | Volume semanal, preço por kg e peso. Ajustes opcionais de perda, sobrepeso e mão de obra. Compara custo nominal e estimado, rendimento e custo mensal. | Incluir perdas e sobrepeso configuráveis, custo de moldagem e comparação de rendimento. Os valores padrão da Aliber são estimativas comerciais. |
| [Saipos](https://saipos.com/sistema/hamburgueria/hamburguer-preco) | Artigo sobre ingredientes, despesas fixas e variáveis, preço, combos e gestão. | Separar custos por unidade, despesas do negócio e margem de contribuição. Simular combos sem desconto obrigatório. |
| [Google Play](https://play.google.com/store/apps/details?id=com.aistudio.burgercost.calculator&referrer=utm_source%3Dapkpure.com) | A ficha apresenta Calculadora de Lanches, com custos e margem. A descrição ampliada no [APKPure](https://apkpure.net/calculadora-de-lanches/com.aistudio.burgercost.calculator) informa cadastro por unidade de medida, ficha técnica e uso offline. | Cadastro reutilizável de insumos e ficha do lanche. A operação do aplicativo não foi testada. |
| [ToBurger](https://www.toburger.io/) | Grupos de convidados com consumo sugerido e lista de compras. | Oferecer grupos editáveis de consumo e um total consolidado. Evitar presumir consumo pela idade. |
| [Time for Burgers](https://www.timeforburgers.com/tools) | Três ferramentas integradas, unidades compartilhadas, receitas e guias. | Conectar planejamento, produção e compras sem redigitar dados. |

### Página completa do Time for Burgers

- [Planejador](https://www.timeforburgers.com/tools/burger-night-planner) combina hambúrguer, acompanhamento, molho e bebida. Ajusta porções, cria lista marcável e ordena etapas a partir do horário de servir. Uma evolução possível é aplicar a mesma ideia a um pedido de produção.
- [Tempo de cocção](https://www.timeforburgers.com/tools/burger-cook-time-calculator) seleciona método, tamanho, estado inicial e proteína, com estimativas e cronômetro por etapa. Priorizar orientação de medir a temperatura interna e apresentar tempos como estimativas.
- [Calculadora de carne](https://www.timeforburgers.com/tools/ground-beef-calculator) calcula por convidados ou carne disponível, considera discos simples e duplos e arredonda embalagens. Explicita hipóteses de peso cru e quantidades de pão e queijo.
- O restante da página liga às receitas, guias e demais ferramentas. Para o app, reutilizar o blend e o lote atuais facilita a passagem entre tarefas.

## Relação com o app atual

O app já calcula lotes por quantidade e peso, distribui cortes e gordura adicionada, possui biblioteca de blends, favoritos, preços locais e pedido compartilhável. O cálculo atual em `App.tsx` soma o custo dos cortes e da gordura e calcula a diferença para o preço de venda. A tela em `src/CalculatorWorkspace.tsx` apresenta o resumo e acesso aos preços. Ainda há espaço para custos além da carne e para rendimento real.

## Ordem recomendada

1. **Custos e preço**. Acrescentar embalagem, complementos, mão de obra e taxas configuráveis por canal. Exibir custo por unidade, contribuição e preço sugerido. Diferenciar contribuição de lucro líquido, que depende das despesas fixas e do volume vendido.
2. **Rendimento real**. Adicionar perda de manipulação e sobrepeso médio opcionais. Exibir rendimento teórico e estimado, custo por unidade produzida e quantidade de compra. Manter os valores atuais como padrão sem perdas.
3. **Compra e produção**. Gerar lista com embalagens configuráveis, arredondamento para cima e sobra prevista. Permitir checklist e incluir os dados no pedido já existente.
4. **Planejamento de eventos**. Converter convidados e consumo editável em quantidade de lanches, inclusive discos por lanche. Usar o cálculo de lote existente e oferecer complementos opcionais.
5. **Cronograma**. Incluir horário de servir, etapas e temporizadores depois de validar os fluxos anteriores.

## Regras propostas para os cálculos

- Massa necessária para os discos = quantidade × discos por unidade × peso cru por disco.
- Com perda de manipulação `p` e sobrepeso médio `s`, massa de compra estimada = massa nominal × (1 + s) ÷ (1 − p). Validar `0 ≤ p < 1` e `s ≥ 0`.
- Embalagens = arredondar para cima a massa de compra ÷ peso da embalagem. Mostrar a sobra separadamente.
- Para margem de contribuição desejada `m` e taxas proporcionais à venda `t`, preço = custo variável por unidade ÷ (1 − m − t), desde que o denominador seja positivo. Incluir taxas fixas por venda no custo e evitar contá-las duas vezes.
- Gordura adicionada e teor total de gordura são medidas diferentes. Sem composição conhecida dos cortes, não afirmar que o blend tem um teor total exato.

## Cuidados de conteúdo

Não copiar tabelas de pontos como garantia de segurança. A referência [FoodSafety.gov](https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures) indica 71 °C para carnes moídas bovinas e 74 °C para aves, com verificação por termômetro. Adequar orientações comerciais às normas locais aplicáveis. Tempos variam conforme espessura e equipamento. As páginas comerciais não estabelecem margens universais.

Esta análise propõe melhorias. O código do aplicativo não foi alterado nesta revisão.
