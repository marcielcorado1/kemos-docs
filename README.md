# Portal de documentação da Kem Soluções (docs.kemsolucoes.com.br)

Documentação pública das APIs da Kem Soluções, num só endereço, com uma aba por produto.
Site estático publicado pela Vercel a cada push em `main` (sem etapa de build).

| Aba | Endereço | De onde vem o conteúdo |
|---|---|---|
| Início | `https://docs.kemsolucoes.com.br/` | `index.html` (texto curto + um cartão por API) |
| KemOS Financeiro | `https://docs.kemsolucoes.com.br/financeiro` | `openapi.yaml` deste repositório |
| Plataforma Kem | `https://docs.kemsolucoes.com.br/plataforma` | `https://www.kemsolucoes.com.br/api/v1/openapi.json`, lido **em tempo real** no navegador |

`/financeiro/` e `/plataforma/` redirecionam (308) para o endereço sem barra final.

## Como o site é montado

| Arquivo | O que é |
|---|---|
| `index.html` | Início. |
| `financeiro/index.html` | Aba KemOS Financeiro (Scalar API Reference carregando `/openapi.yaml`). |
| `plataforma/index.html` | Aba Plataforma Kem (Scalar API Reference com a especificação da plataforma). |
| `openapi.yaml` | **Fonte da aba KemOS Financeiro** (OpenAPI 3.1). Endpoints, exemplos, textos das seções (Markdown em `info.description` e nas descrições das tags). Continua publicado em `/openapi.yaml`. |
| `legado.html` | Versão anterior da documentação do KemOS (HTML escrito à mão), mantida em `/legado.html`. |
| `assets/portal.css` | Cabeçalho, abas, busca, Início e cores (verde da marca Kem Soluções, `#10b981`). |
| `assets/kem-logo.svg` | Marca da Kem Soluções (o mesmo ícone público de www.kemsolucoes.com.br). |
| `assets/tema.js` | Tema claro/escuro: segue o sistema até a pessoa escolher; a escolha fica no `localStorage` (`kem-tema`) e vale para todas as abas. |
| `assets/cabecalho.js` | Botão de tema do cabeçalho. |
| `assets/apis.js` | Lista das APIs do portal (nome, aba, endereço da especificação). Usada pela busca e pela aba Plataforma Kem. |
| `assets/busca.js` | Busca global do cabeçalho (veja abaixo). |
| `assets/scalar-comum.js` | Configuração do Scalar comum às duas abas (tema verde, idioma, só leitura, clientes de código). |
| `assets/financeiro.js`, `assets/plataforma.js` | O que cada aba entrega ao Scalar. |
| `assets/ancoras-antigas.js` | Redireciona links antigos com âncora (veja abaixo). |
| `vendor/scalar/standalone.js` | Bundle do Scalar hospedado aqui (sem CDN). Versão em `vendor/scalar/VERSION`. |
| `vendor/js-yaml/` | Leitor de YAML (js-yaml, licença MIT) usado pela busca para ler o `openapi.yaml`. |
| `scripts/servidor-local.mjs` | Servidor local que aplica o `vercel.json` (headers, redirects, barra final). |
| `vercel.json` | Headers (CSP, cache, `Content-Type` do YAML) e redirects. |

Todo JavaScript fica em arquivos próprios (nada inline) porque a CSP só aceita scripts de `'self'`.

### Aba KemOS Financeiro

Para mudar o conteúdo, edite **só o `openapi.yaml`**. Use apenas valores fictícios nos exemplos
(repositório público): `fc_live_xxxx…`, `fc_sgp_xxxx…`, UUIDs com zeros/uns, `5511999999999`,
`Maria Silva`, `sgp.exemplo.com.br`.

### Aba Plataforma Kem

A especificação é baixada pelo navegador de `https://www.kemsolucoes.com.br/api/v1/openapi.json`
a cada visita (a plataforma libera CORS e guarda em cache por 5 minutos). **Nada dos endpoints é copiado
para este repositório**: o que mudar na plataforma aparece aqui sem novo deploy do portal.

Antes de entregar o documento ao Scalar, `assets/plataforma.js` só completa o que faltar, sem mexer nos
endpoints: `servers` (base `https://www.kemsolucoes.com.br/api/v1`), o esquema Bearer
(`Authorization: Bearer SEU_TOKEN`) e um parágrafo curto de introdução. Se a plataforma não responder,
a página mostra um aviso com o botão **Tentar de novo**.

O token é gerado pelo dono da conta no painel da plataforma.

### Documentação só de leitura

Nenhuma aba envia requisições. Cada endpoint mostra **exemplos de requisição**
em cURL, JavaScript (fetch) e Python (requests). Opções do Scalar em `assets/scalar-comum.js`:

| Opção | Valor | Efeito |
|---|---|---|
| `hideTestRequestButton` | `true` | sem o botão "Test Request" |
| `hideClientButton` | `true` | sem "Abrir cliente de API" (client.scalar.com) |
| `proxyUrl` | `''` | nada passa por proxy.scalar.com |
| `persistAuth` | `false` | nenhuma credencial salva no navegador |
| `telemetry` | `false` | sem telemetria |
| `agent` / `mcp` | `{ disabled: true }` | sem agente de IA nem MCP do Scalar |
| `httpClients`, `defaultHttpClient` | `shell/curl`, `js/fetch`, `python/requests` | só esses três exemplos; cURL é o padrão |
| `hideDarkModeToggle` | `true` | o tema vem do botão do cabeçalho do portal |

## Busca global

O campo **Buscar nas APIs** (atalho `/`) procura nas duas APIs ao mesmo tempo, sem serviço externo e sem
índice para gerar à mão:

1. No primeiro foco, `assets/busca.js` baixa `/openapi.yaml` (lido com `vendor/js-yaml`) e a especificação
   da plataforma (em tempo real).
2. Indexa as seções da introdução (títulos `#` e `##` de `info.description`), as tags e as operações
   (método, caminho, resumo e descrição).
3. Mostra os resultados agrupados por produto; setas ↑/↓ escolhem, Enter abre, Esc fecha.
4. Cada resultado abre a aba certa já na âncora do Scalar 1.88, por exemplo
   `/plataforma#tag/cursos/GET/courses` ou `/financeiro#description/autenticação`. O slug da âncora segue a
   regra do Scalar (minúsculas, acentos mantidos, espaços viram `-`). Ao atualizar o Scalar, confira se o
   formato das âncoras continua o mesmo.

Como o índice é montado na hora a partir das especificações, mudanças no `openapi.yaml` ou na plataforma
entram na busca sozinhas.

## Links antigos

Antes do portal, a referência do KemOS ficava em `/`, com âncoras como
`/#tag/avisos-do-sgp/POST/api/v1/whatsapp/sgp/{gateway_id}`, `/#description/...` ou `/#model/...`.
O `#` não chega ao servidor, então `assets/ancoras-antigas.js` (carregado no início do Início) manda
essas âncoras para `/financeiro` com o mesmo `#`. Redirects do servidor (`vercel.json`): `/index.html` → `/`,
`/financeiro/index.html` e `/financeiro.html` → `/financeiro`, `/plataforma/index.html` e
`/plataforma.html` → `/plataforma`. `/openapi.yaml` e `/legado.html` continuam nos mesmos endereços.

## Segurança (CSP)

`connect-src 'self' https://www.kemsolucoes.com.br`: o navegador só busca dados no próprio portal e na
especificação pública da plataforma. Scripts só de `'self'`. A `legado.html` mantém a CSP antiga dela.

## Validar o spec

```bash
npx -y @redocly/cli lint openapi.yaml
```

O único aviso esperado é `info-license` (a API não tem licença pública).

## Ver localmente

```bash
node scripts/servidor-local.mjs        # http://localhost:8080/
```

O servidor aplica os headers (inclusive a CSP), os redirects e a regra de barra final do `vercel.json`.
A aba Plataforma Kem precisa de internet para buscar a especificação.

## Atualizar o Scalar

Versão atual: **@scalar/api-reference 1.88.0** (`vendor/scalar/VERSION`).

```bash
tmp=$(mktemp -d) && cd "$tmp"
npm init -y >/dev/null
npm i --ignore-scripts @scalar/api-reference@latest
node -p "require('@scalar/api-reference/package.json').version"
cp node_modules/@scalar/api-reference/dist/browser/standalone.js <repo>/vendor/scalar/standalone.js
cp node_modules/@scalar/api-reference/LICENSE <repo>/vendor/scalar/LICENSE
# atualize vendor/scalar/VERSION e a versão neste README
```

Depois de atualizar, confira localmente: página sem erros no console, nenhum botão de enviar
requisição, as opções de `assets/scalar-comum.js` ainda existentes na nova versão (`hideTestRequestButton`,
`hideClientButton`, `proxyUrl`, `persistAuth`, `telemetry`, `agent`, `mcp`, `httpClients`, `localization`),
o tema escuro acompanhando o botão do cabeçalho e as âncoras da busca levando ao endpoint certo.

## Atualizar o js-yaml

Versão em `vendor/js-yaml/VERSION`. Copie `dist/js-yaml.min.js` e `LICENSE` do pacote `js-yaml` do npm
(sem a linha `sourceMappingURL`).
