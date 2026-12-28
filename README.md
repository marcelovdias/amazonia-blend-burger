# Amazônia Blend Burger

Calculadora de blends, custos e produção de hambúrgueres em React + Vite, com versão Android em Capacitor.

## Executar no navegador

```powershell
npm ci
npm run dev
```

A base de receitas é local. Não é necessária chave de API. A extração de receita por imagem está desativada.

## Android

As instruções de compilação, assinatura e publicação estão em [ANDROID.md](ANDROID.md).

```powershell
./scripts/build-android.ps1 -Variant Release
```

O comando gera APK e AAB assinados em `artifacts/` quando a chave local de upload está configurada.
