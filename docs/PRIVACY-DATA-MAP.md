# Mapa de dados — Amazônia Blend Burger 1.1.0

Responsável confirmado pelo proprietário: Marcelo de Vasconcellos Dias. Contato confirmado: marcelovdias@gmail.com.

A política entregue está em `public/privacy.html` e é acessível em **Mais → Política de privacidade**, inclusive no pacote Android sem conexão. A mesma página pode ser publicada como HTML estático em HTTPS para preencher a URL de privacidade no Play Console. Ainda não foi publicada por este trabalho.

| Dados / serviço | Implementação | Destino / retenção |
|---|---|---|
| Receitas, quantidades, custos, favoritos | `App.tsx`, chaves `burger-master-*` | Armazenamento local até exclusão ou alteração |
| Datas e instruções de produção | `src/usePersistentText.ts` | Armazenamento local até exclusão ou alteração |
| Histórico de produção | `src/productionOrders.ts` | Pedidos salvos com quantidades, instruções e preços no dispositivo até exclusão ou atualização do pedido |
| Busca, categoria e aba | `src/CalculatorWorkspace.tsx` | Armazenamento local |
| Posições de rolagem | `src/CalculatorWorkspace.tsx` | Armazenamento de sessão |
| Tamanho / dobradiça | `FoldableController.java` | Memória local durante uso, sem envio ou histórico |
| Compartilhamento e impressão | `src/native.ts`, `ReportPrinterPlugin.java` | Serviço escolhido pelo usuário; cópias externas não são apagadas pelo app |
| Fotos em conteúdo auxiliar | `src/data/blends.ts`, componentes de conteúdo | Requisições ao Unsplash; práticas do provedor |
| Telemetria | `index.tsx` | Componentes Analytics e Speed Insights removidos; não são montados nem na web nem no Android |
| Atendimento por e-mail | Contato voluntário do usuário | Caixa de suporte; retenção conforme atendimento e hipóteses legais descritas na política |

**Apagar dados deste dispositivo** pede confirmação, remove as chaves do aplicativo em localStorage e sessionStorage e reinicia com os padrões. Não remove outros dados da mesma origem, PDFs exportados, mensagens compartilhadas ou imagens estáticas em cache. O manifesto desativa backup automático e HTTP sem criptografia; não declara câmera, microfone, localização ou armazenamento amplo.

Reavaliar a política e a declaração Segurança dos dados sempre que houver mudança de SDK, hospedagem, imagens externas, sincronização, anúncios ou coleta. O preenchimento do Play Console deve considerar também as práticas dos terceiros; esta documentação não declara uma aprovação da loja.

Referências consultadas: [política de dados do Google Play](https://support.google.com/googleplay/android-developer/answer/18977446), [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm).
