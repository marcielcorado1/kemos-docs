/*
 * Configuração do Scalar API Reference para docs.kemsolucoes.com.br.
 * Arquivo separado (e não inline) para a CSP permitir só scripts de 'self'.
 *
 * Segurança:
 *  - proxyUrl: ''        → o "Experimentar" chama a API direto do navegador, sem proxy.scalar.com
 *                          (as chaves dos usuários nunca passam por terceiros).
 *  - persistAuth: false  → a chave digitada não é salva no localStorage.
 *  - telemetry: false    → sem telemetria; agente de IA e MCP do Scalar desativados.
 */
(function () {
  'use strict'

  var customCss = [
    '.light-mode {',
    '  --scalar-color-accent: #2563eb;',
    '  --scalar-background-accent: #eff6ff;',
    '  --scalar-sidebar-color-active: #2563eb;',
    '  --scalar-sidebar-item-active-background: #eff6ff;',
    '}',
    '.dark-mode {',
    '  --scalar-background-1: #0b1120;',
    '  --scalar-background-2: #0f172a;',
    '  --scalar-background-3: #1e293b;',
    '  --scalar-border-color: #1e293b;',
    '  --scalar-color-accent: #60a5fa;',
    '  --scalar-background-accent: #1e3a5f;',
    '  --scalar-sidebar-background-1: #0f172a;',
    '  --scalar-sidebar-color-active: #60a5fa;',
    '  --scalar-sidebar-item-active-background: #1e3a5f;',
    '}',
  ].join('\n')

  Scalar.createApiReference('#app', {
    url: '/openapi.yaml',
    theme: 'default',
    layout: 'modern',
    customCss: customCss,
    darkMode: false,
    hideDarkModeToggle: false,

    // Experimentar (Test Request) direto para https://app.kemsolucoes.com.br
    proxyUrl: '',
    // O botão "Abrir cliente de API" leva a client.scalar.com (terceiro, que usa proxy.scalar.com por
    // padrão). Fica oculto para que nenhuma chave seja digitada fora deste site. O "Testar" continua.
    hideClientButton: true,
    hideTestRequestButton: false,
    persistAuth: false,

    // Exemplos de código: cURL (padrão), JavaScript, Python e PHP
    defaultHttpClient: { targetKey: 'shell', clientKey: 'curl' },
    httpClients: ['shell/curl', 'js/fetch', 'node/fetch', 'python/requests', 'php/curl', 'php/guzzle'],
    featuredClients: ['shell/curl', 'js/fetch', 'python/requests', 'php/curl'],

    // Interface em português (o Scalar traz o dicionário "pt")
    localization: { locale: 'pt-BR' },

    // Sem telemetria, sem agente de IA, sem MCP, sem fontes externas
    telemetry: false,
    agent: { disabled: true },
    mcp: { disabled: true },
    withDefaultFonts: false,
    showDeveloperTools: 'never',

    documentDownloadType: 'yaml',
    defaultOpenFirstTag: true,
    operationTitleSource: 'summary',
    orderRequiredPropertiesFirst: true,

    favicon: '/assets/favicon.svg',
    metaData: {
      title: 'KemOS API — Documentação',
      description: 'Documentação da API do KemOS para integradores, ISPs e revendedores.',
    },
  })
})()
