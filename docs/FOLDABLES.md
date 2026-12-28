# Uso em aparelhos dobráveis — versão 1.1.0

## Comportamento implementado

- Activity redimensionável (`android:resizeableActivity="true"` na Activity e na `<application>`), sem orientação fixa, com ajuste ao teclado e gesto de voltar preditivo (`android:enableOnBackInvokedCallback="true"`).
- Configurações de tamanho, orientação, layout e escala de fonte (`fontScale`) são tratadas pela Activity do Capacitor sem recriar a interface a cada mudança entre tela externa e interna.
- Suporte às media queries padrão **CSS Viewport Segments** (`horizontal-viewport-segments: 2` e `vertical-viewport-segments: 2`) para alinhar formulário e resumo em segmentos separados e desativar `position: sticky` em modo mesa/tabletop.
- AndroidX WindowManager 1.5.1 acompanha a dobradiça enquanto a Activity está visível. Quando a dobra separa a tela ou tem uma área oclusa, o WebView fica no maior painel desobstruído, com margem de 8 dp junto à dobra. Em empate, usa o painel esquerdo ou superior. Ao abrir completamente uma tela sem separação, volta à área disponível inteira.
- Essa estratégia protege campos, menus, política de privacidade e janelas auxiliares de uma dobradiça. Não implementa duas superfícies independentes em cada metade da tela.
- Navegação inferior em janelas compactas; navegação lateral nas ampliadas e nas janelas largas com pouca altura. Resumo em uma coluna quando não há espaço suficiente para duas.
- Campos de produção, categoria, busca e destino atual são mantidos localmente; rolagem por destino é mantida na sessão. Receitas, preços e favoritos continuam usando as chaves anteriores.
- Conteúdo com margens para recortes da tela, modais roláveis e resumo sem posição fixa em janelas baixas.

## Testes reproduzíveis

```powershell
node --experimental-strip-types --test scripts/storage.test.ts
$env:JAVA_HOME = 'CAMINHO_DO_JDK_21'
./android/gradlew.bat -p android :app:testDebugUnitTest
# Usar apenas em um emulador isolado: o teste altera e restaura a resolução.
$env:ANDROID_SERIAL = 'SERIAL_DO_EMULADOR'
./android/gradlew.bat -p android :app:connectedDebugAndroidTest
```

Os testes de unidade cobrem limites da dobradiça vertical/horizontal e dobradiças fora de uma janela dividida. Os testes de armazenamento cobrem recuperação de texto, entrada inválida e exclusão restrita às chaves do app. O teste instrumentado verifica rotação por mudança de resolução, navegação, conservação das instruções após recriação da Activity e acesso à política embarcada.

## Validação para distribuição

Testar o APK atualizado nas telas externa e interna; estados aberto, fechado e semiaberto; rotações; tela dividida; teclado aberto; ampliação de fonte; retorno do segundo plano; impressão e compartilhamento. Conferir que controles ficam fora da dobra e que dados e posição de leitura não desaparecem. Testar também uma dobradiça horizontal.

Os testes automatizados e a compilação não representam certificação ou aprovação do Google Play. Antes da publicação, completar o checklist de [qualidade adaptativa do Android](https://developer.android.com/docs/quality-guidelines/adaptive-app-quality), capturar as imagens reais exigidas e avaliar em hardware físico.


## Resultado desta execução

- TypeScript e build web Android: aprovados.
- APK e AAB 1.1.0 (código 2): compilados e assinados; assinatura do APK verificada.
- 7 testes de geometria da dobradiça: aprovados.
- 3 testes de armazenamento e exclusão: aprovados.
- Conteúdo do APK: política completa, responsável, e-mail e exclusão local conferidos; endpoints de Analytics e Speed Insights ausentes do bundle.
- Teste instrumentado da política embarcada: aprovado no emulador isolado.
- O emulador apresentou travamentos do Pixel Launcher e System UI. O teste de redimensionamento foi interrompido na reinicialização do ambiente; a tentativa com aceleração gráfica do host também não disponibilizou os serviços de janela no período de validação. Esse teste permanece não concluído e deve ser executado em emulador estável ou aparelho físico. Não houve falha de asserção do aplicativo nesse teste interrompido.
- Não houve teste em hardware físico ou avaliação do Google Play.
