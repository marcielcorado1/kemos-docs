/*
 * Configuração do Scalar API Reference comum às abas "KemOS Financeiro" e "Plataforma Kem".
 * Arquivo separado (e não inline) para a CSP permitir só scripts de 'self'.
 *
 * Documentação só de leitura (sem "Testar"/"Experimentar"):
 *  - hideTestRequestButton: true → sem o botão "Test Request" em nenhum endpoint.
 *  - hideClientButton: true      → sem "Abrir cliente de API" (client.scalar.com).
 *  - proxyUrl: ''                → nada passa por proxy.scalar.com.
 *  - persistAuth: false          → nenhuma credencial salva no localStorage.
 *  - telemetry: false            → sem telemetria; agente de IA e MCP do Scalar desativados.
 * Exemplos de código: só cURL, JavaScript (fetch) e Python (requests).
 *
 * O tema claro/escuro vem do botão do cabeçalho (assets/tema.js); o botão do próprio Scalar fica oculto.
 */
(function () {
  'use strict'

  var customCss = [
    '.light-mode {',
    '  --scalar-color-accent: #047857;',
    '  --scalar-background-accent: #ecfdf5;',
    '  --scalar-link-color: #047857;',
    '  --scalar-link-color-hover: #065f46;',
    '  --scalar-sidebar-color-active: #047857;',
    '  --scalar-sidebar-item-active-background: #ecfdf5;',
    '  --scalar-sidebar-indent-border-active: #10b981;',
    '}',
    '.dark-mode {',
    '  --scalar-background-1: #0b1120;',
    '  --scalar-background-2: #0f172a;',
    '  --scalar-background-3: #1e293b;',
    '  --scalar-border-color: #1e293b;',
    '  --scalar-color-accent: #34d399;',
    '  --scalar-background-accent: rgba(16, 185, 129, 0.14);',
    '  --scalar-link-color: #34d399;',
    '  --scalar-link-color-hover: #6ee7b7;',
    '  --scalar-sidebar-background-1: #0f172a;',
    '  --scalar-sidebar-color-active: #34d399;',
    '  --scalar-sidebar-item-active-background: rgba(16, 185, 129, 0.14);',
    '  --scalar-sidebar-indent-border-active: #10b981;',
    '}',
  ].join('\n')

  function modo() {
    return window.KemTema ? window.KemTema.atual() : 'light'
  }

  function opcoes(extra) {
    var m = modo()
    var base = {
      theme: 'default',
      layout: 'modern',
      customCss: customCss,

      // Tema controlado pelo cabeçalho do portal (o botão do Scalar fica oculto)
      darkMode: m === 'dark',
      hideDarkModeToggle: true,

      // Só leitura: sem "Testar", sem cliente de API, sem proxy, sem guardar credenciais
      hideTestRequestButton: true,
      hideClientButton: true,
      proxyUrl: '',
      persistAuth: false,
      isEditable: false,

      // Exemplos de requisição: cURL (padrão), JavaScript (fetch) e Python (requests)
      defaultHttpClient: { targetKey: 'shell', clientKey: 'curl' },
      httpClients: ['shell/curl', 'js/fetch', 'python/requests'],
      featuredClients: ['shell/curl', 'js/fetch', 'python/requests'],

      // Interface em português (o Scalar traz o dicionário "pt")
      localization: { locale: 'pt-BR' },

      // Sem telemetria, sem agente de IA, sem MCP, sem fontes externas
      telemetry: false,
      agent: { disabled: true },
      mcp: { disabled: true },
      withDefaultFonts: false,
      showDeveloperTools: 'never',

      defaultOpenFirstTag: true,
      operationTitleSource: 'summary',
      orderRequiredPropertiesFirst: true,
      favicon: '/assets/kem-logo.svg',
    }
    for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) base[k] = extra[k]
    return base
  }

  /*
   * O Scalar aplica o tema com as classes "light-mode"/"dark-mode" no <body> e guarda a escolha em
   * localStorage "colorMode". Mantemos as duas coisas iguais ao tema do portal; se o Scalar
   * reaplicar a classe dele (ex.: mudança de tema do sistema), o observador corrige.
   */
  function sincronizarTema(m) {
    try { window.localStorage.setItem('colorMode', m) } catch (e) {}
    var b = document.body
    if (b.classList.contains('dark-mode') !== (m === 'dark')) b.classList.toggle('dark-mode', m === 'dark')
    if (b.classList.contains('light-mode') !== (m !== 'dark')) b.classList.toggle('light-mode', m !== 'dark')
  }

  window.KemScalar = {
    criar: function (seletor, extra) {
      sincronizarTema(modo())
      var instancia = window.Scalar.createApiReference(seletor, opcoes(extra))
      if (window.KemTema) window.KemTema.aoMudar(sincronizarTema)
      new MutationObserver(function () { sincronizarTema(modo()) }).observe(document.body, {
        attributes: true,
        attributeFilter: ['class'],
      })
      return instancia
    },
  }
})()
