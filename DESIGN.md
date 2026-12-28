# Amazônia Blend Burger — interface adaptativa

Modo de uso: Operate. Identidade existente preservada: Montserrat local, laranja para ações e seleção, superfícies claras e texto em carvão. Resumo com superfície verde escura e ação de preparo em tom claro.

## Estrutura
Calcular, Blends, Produção e Mais são os quatro destinos principais. Calcular apresenta receita, lote, gordura e ingredientes; Produção mantém o pedido e as instruções. Biblioteca local com busca. Custos, editor e conteúdo auxiliar ainda usam painéis sobrepostos.

## Tamanho de janela
Uma coluna é o padrão. Em largura a partir de 1100 px, calculadora e resumo ficam lado a lado. A partir de 840 px há navegação lateral; telas compactas usam barra inferior. Em janela larga com altura até 480 px, a navegação vai para a lateral para manter espaço para os campos. Os limites são medidos no viewport do WebView, já ajustado ao painel seguro pelo Android quando há dobradiça separadora.

## Controles e continuidade
Controles principais com área mínima de 48 px, rótulos explícitos e foco visível. Respeitar movimento reduzido. Preservar receitas, favoritos, preços, dados de produção, busca e destino; manter rolagem na sessão. Não colocar ações sobre a dobra. Em dobra separadora, usar um painel seguro, sem reconstruir o componente React.

## Privacidade
Acesso permanente em Mais. Exclusão local com confirmação explícita. Não montar componentes de telemetria. A política completa é um documento HTML local, sem fontes ou scripts externos.

## Limites da revisão
As decisões acima descrevem a implementação. A aprovação em loja e o comportamento em aparelhos físicos dependem dos testes documentados em `docs/FOLDABLES.md`.
