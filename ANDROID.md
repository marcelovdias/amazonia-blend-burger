# Amazônia Blend Burger — Android

Projeto Capacitor 8, identificador `com.amazoniablendburger.app`, versão 1.1.0 (código 2), Android 7+ e SDK de destino 36. O identificador deve ser mantido após a primeira publicação.

## Gerar os arquivos

Requer Node 22+, JDK 21 e Android SDK 36. Configure `JAVA_HOME` e o caminho do SDK em `android/local.properties` (arquivo local, ignorado pelo Git).

```powershell
npm ci
./scripts/build-android.ps1 -Variant Debug
./scripts/build-android.ps1 -Variant Release
```

Os arquivos finais ficam em `artifacts/`: APK para instalação direta e AAB para envio ao Google Play Console. Para abrir no Android Studio: `npm run android:open`.

## Assinatura

A chave de upload está em `android/upload-key.jks`, com configuração em `android/keystore.properties`. Ambos são privados, ignorados pelo Git e precisam de backup seguro fora deste computador. As senhas estão somente no arquivo de configuração local. Não envie esses arquivos junto com o APK. Use Play App Signing na publicação e preserve a chave de upload para atualizações.

Em outro computador, restaure esses dois arquivos do backup. Para criar uma chave diferente antes da primeira publicação, use o assistente **Generate Signed Bundle / APK** no Android Studio e configure:

```properties
storeFile=upload-key.jks
storePassword=SENHA_DA_CHAVE
keyAlias=upload
keyPassword=SENHA_DA_CHAVE
```

## Publicação

1. Responsável confirmado: Marcelo de Vasconcellos Dias; contato: marcelovdias@gmail.com.
2. Publicar `public/privacy.html` em uma URL pública HTTPS e informar essa URL no Play Console. A política completa já inclui o responsável e está acessível no menu Mais, offline no app. Consulte `docs/PRIVACY-DATA-MAP.md`.
3. Preparar ícone PNG 512×512, imagem de destaque 1024×500 e capturas reais do aplicativo. O ícone PNG herdado do projeto é uma captura de tela antiga e não deve ser usado na loja; o Android usa o novo desenho vetorial de hambúrguer.
4. Criar o aplicativo no Play Console, preencher descrição, classificação de conteúdo, público-alvo, anúncios e Segurança dos dados conforme a versão entregue. Os componentes de telemetria da Vercel foram removidos da entrada da aplicação, tanto na web como no Android. Imagens ilustrativas externas ainda fazem requisições ao Unsplash.
5. Enviar o AAB para teste interno, testar em aparelhos e cumprir os requisitos de teste/produção que o Play Console apresentar para a conta.
6. Verificar o relatório de pré-lançamento antes de promover à produção.

As receitas, preços e favoritos são mantidos localmente. Os cálculos, estilos, fontes e ícones estão no pacote e funcionam sem internet; fotos externas precisam de conexão. A extração de receita por IA já estava desativada neste projeto e não foi reativada. Não há solicitação de permissões de câmera ou armazenamento no manifesto.

## Validação em aparelho

Instalar o APK; abrir sem internet; alterar pesos, gordura e preços; salvar favorito e reabrir o app; compartilhar o relatório; abrir impressão/Salvar como PDF; verificar navegação inferior com gestos, rotação, teclado e tamanho de fonte maior. Sem um aparelho ou emulador conectado, a compilação não substitui esses testes.

Para atualizar, incrementar `versionCode` e `versionName` em `android/app/build.gradle`, manter a mesma chave e gerar novamente os dois artefatos.


## Aparelhos dobráveis

As adaptações e os testes estão descritos em [docs/FOLDABLES.md](docs/FOLDABLES.md). A versão 1.1.0 usa AndroidX WindowManager para manter a interface fora de dobradiças separadoras e preserva os dados de produção no aparelho. Isso não equivale a uma certificação do Google Play.
