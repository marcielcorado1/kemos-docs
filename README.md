# KemOS docs (docs.kemsolucoes.com.br)

Documentação pública da API do KemOS. Site estático publicado pela Vercel a cada push em `main`.

## Como o site é montado

| Arquivo | O que é |
|---|---|
| `openapi.yaml` | **Fonte da documentação** (OpenAPI 3.1). Endpoints, exemplos, textos das seções (Markdown em `info.description` e nas descrições das tags) e webhooks. |
| `index.html` | Página que carrega o Scalar API Reference e aponta para `/openapi.yaml`. |
| `assets/scalar-config.js` | Configuração do Scalar (tema, idioma, clientes de código, "Testar" sem proxy, sem telemetria). Fica fora do HTML para a CSP aceitar só scripts de `'self'`. |
| `assets/kemos.css`, `assets/favicon.svg` | Cabeçalho e identidade KemOS. |
| `vendor/scalar/standalone.js` | Bundle do Scalar hospedado aqui (sem CDN). Versão em `vendor/scalar/VERSION`. |
| `legado.html` | Versão anterior da documentação (HTML escrito à mão), mantida em `/legado.html`. |
| `vercel.json` | Headers: CSP, cache, `Content-Type` do YAML. |

Para mudar o conteúdo, edite **só o `openapi.yaml`**. Use apenas valores fictícios nos exemplos
(repositório público): `fc_live_xxxx…`, `fc_sgp_xxxx…`, UUIDs com zeros/uns, `5511999999999`,
`Maria Silva`, `sgp.exemplo.com.br`.

O botão **Testar** chama `https://app.kemsolucoes.com.br` direto do navegador (`proxyUrl: ''`), então
depende do CORS do app para a origem `https://docs.kemsolucoes.com.br`. O botão "Abrir cliente de API"
(que leva a client.scalar.com) fica oculto de propósito.

## Validar o spec

```bash
npx -y @redocly/cli lint openapi.yaml
```

O único aviso esperado é `info-license` (a API não tem licença pública).

## Ver localmente

```bash
python3 -m http.server 8080
# abra http://localhost:8080/
```

(O `http.server` não aplica os headers do `vercel.json`; a CSP só vale na Vercel.)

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

Depois de atualizar, confira localmente: página sem erros no console, o "Testar" indo direto para
`https://app.kemsolucoes.com.br` (nada de `proxy.scalar.com`) e as opções de `assets/scalar-config.js`
ainda existentes na nova versão (`proxyUrl`, `persistAuth`, `telemetry`, `hideClientButton`, `localization`).
