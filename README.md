# Sem IA

Extensão WebExtension que bloqueia sites conhecidos de inteligência artificial e oculta assistentes, chatbots e botões de geração por IA em outras páginas.

## O que já funciona

- bloqueio local de serviços conhecidos por regras nativas do navegador;
- detecção de interfaces em português e inglês, inclusive conteúdo inserido depois do carregamento;
- remoção da Visão Geral criada por IA e do atalho Modo IA na pesquisa Google;
- remoção do Copilot embutido, dos atalhos e da pesquisa Copilot no Bing;
- bloqueio de páginas e frames web do Copilot usados por painéis laterais;
- modo rigoroso opcional;
- lista de sites permitidos e lista pessoal de bloqueios;
- interface adaptada a telas pequenas;
- nenhum servidor, telemetria ou envio do conteúdo visitado.

## Gerar os pacotes com Python

Requer apenas Python 3.10 ou superior, sem bibliotecas externas.

```powershell
python tools/build.py --check
python tools/build.py
```

Os arquivos finais serão criados em `dist/sem-ia-chromium.zip` e `dist/sem-ia-firefox.zip`.

## Instalação para desenvolvimento

### Chrome, Edge, Brave e outros Chromium no computador

1. Execute `python tools/build.py`.
2. Descompacte `dist/sem-ia-chromium.zip`.
3. Abra a página de extensões do navegador, ative o modo de desenvolvedor e escolha **Carregar sem compactação**.

Chrome e Edge para Android não permitem instalar extensões comuns. Alguns navegadores Android baseados em Chromium aceitam extensões, mas a compatibilidade depende do fabricante.

### Firefox no computador

1. Execute `python tools/build.py`.
2. Abra `about:debugging#/runtime/this-firefox`.
3. Escolha **Carregar extensão temporária** e selecione `dist/sem-ia-firefox.zip`.

### Firefox para Android

O pacote inclui a declaração `gecko_android`, mas a instalação permanente em celular exige publicação e assinatura no Firefox Add-ons (AMO). Para testes avançados, use Firefox Nightly/Beta e as ferramentas de depuração Android da Mozilla.

## Personalizar os sites bloqueados

Edite `config/ai-domains.json` e execute novamente `python tools/build.py`. Use um domínio (`exemplo.com`) ou um caminho específico (`exemplo.com/chat`).

## Limitações

- a detecção visual usa evidências no HTML; sites podem mudar e exigir novos padrões;
- o modo rigoroso pode ocultar elementos legítimos, por isso fica desligado por padrão;
- páginas internas do navegador e algumas lojas de extensões não permitem scripts de extensão;
- Safari/iPhone requer conversão e assinatura com Xcode e uma conta Apple Developer.
- extensões não controlam diretamente a interface interna da barra lateral do Edge; o bloqueio do Copilot nesse painel funciona quando ele é carregado por uma página ou frame web reconhecido, mas a Microsoft pode servir versões internas que ignoram extensões.

## Privacidade

As configurações ficam em `storage.local`. A extensão não possui código remoto, analytics ou chamadas de rede próprias.
