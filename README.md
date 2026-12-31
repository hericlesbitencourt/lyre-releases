# lyre-releases

Pacotes assinados do Lyre. O aplicativo procura aqui as versões novas.

## Gerar uma versão

O código fica em outro repositório, privado. Este só o lê para gerar os pacotes:

```bash
gh workflow run build.yml -R hericlesbitencourt/lyre-releases -f notes='O que mudou'
```

O GitHub gera, testa, abre e assina o Lyre para macOS (Apple Silicon), Windows e
Linux, e deixa um rascunho. Depois de conferir, publique com o número da versão:

```bash
gh release edit vX.Y.Z -R hericlesbitencourt/lyre-releases --draft=false --latest
```

Uma versão já publicada nunca é alterada.

## Segredos deste repositório

- `TAURI_SIGNING_PRIVATE_KEY`: assina as atualizações.
- `LYRE_SOURCE_KEY`: lê o código, sem poder alterá-lo.

Os registros daqui são públicos. Não coloque neste repositório a conexão com o
banco nem outra credencial, e passe os comandos por `scripts/quiet.sh`.
