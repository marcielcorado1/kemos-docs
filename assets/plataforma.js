/*
 * Aba "Plataforma Kem": lê a especificação pública da API da plataforma EM TEMPO REAL, direto de
 * https://www.kemsolucoes.com.br/api/v1/openapi.json (CORS liberado, cache de 5 minutos).
 * Nada dos endpoints é copiado para este repositório: o que mudar na plataforma aparece aqui sem deploy.
 *
 * Antes de entregar ao Scalar, o documento só é completado (nunca os endpoints):
 *  - servers, se faltar → https://www.kemsolucoes.com.br/api/v1
 *  - esquema de autenticação Bearer, se faltar
 *  - um parágrafo curto, em português, explicando base URL e token no início da descrição
 */
(function () {
  'use strict'

  var api = window.KemAPIs.filter(function (a) { return a.id === 'plataforma' })[0]
  var alvo = document.getElementById('app')
  var estado = document.getElementById('kem-estado')

  var INTRO = [
    '> **Como usar esta API**',
    '>',
    '> - **Base URL:** `' + api.baseUrl + '`',
    '> - **Autenticação:** envie o token no cabeçalho `Authorization: Bearer SEU_TOKEN`.',
    '>   O token é gerado pelo dono da conta no painel da plataforma. Guarde-o no seu servidor, nunca no navegador.',
    '> - Os exemplos de requisição usam valores fictícios: troque `SEU_TOKEN` e os ids pelos seus.',
    '',
    '',
  ].join('\n')

  function completar(doc) {
    if (!Array.isArray(doc.servers) || doc.servers.length === 0) {
      doc.servers = [{ url: api.baseUrl }]
    }
    doc.components = doc.components || {}
    var esquemas = (doc.components.securitySchemes = doc.components.securitySchemes || {})
    if (Object.keys(esquemas).length === 0) {
      esquemas.bearerAuth = {
        type: 'http',
        scheme: 'bearer',
        description: 'Token da API no cabeçalho Authorization: Bearer SEU_TOKEN.',
      }
      if (!doc.security) doc.security = [{ bearerAuth: [] }]
    }
    doc.info = doc.info || {}
    doc.info.description = INTRO + (doc.info.description || '')
    return doc
  }

  function mostrarCarregando() {
    estado.hidden = false
    estado.innerHTML = ''
    var p = document.createElement('p')
    p.setAttribute('role', 'status')
    p.textContent = 'Carregando a documentação da Plataforma Kem…'
    estado.appendChild(p)
  }

  function mostrarErro() {
    estado.hidden = false
    estado.innerHTML = ''
    var h = document.createElement('h1')
    h.textContent = 'Não foi possível carregar a documentação agora'
    var p = document.createElement('p')
    p.textContent =
      'A especificação da API é lida direto da plataforma e não respondeu. Verifique sua conexão e tente de novo em instantes.'
    var b = document.createElement('button')
    b.type = 'button'
    b.textContent = 'Tentar de novo'
    b.addEventListener('click', carregar)
    var p2 = document.createElement('p')
    var a = document.createElement('a')
    a.href = api.spec
    a.rel = 'noopener'
    a.textContent = 'Abrir a especificação (JSON)'
    p2.appendChild(a)
    estado.setAttribute('role', 'alert')
    estado.appendChild(h)
    estado.appendChild(p)
    estado.appendChild(b)
    estado.appendChild(p2)
    b.focus()
  }

  function carregar() {
    mostrarCarregando()
    fetch(api.spec, { credentials: 'omit', headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status)
        return r.json()
      })
      .then(function (doc) {
        if (!doc || typeof doc !== 'object' || !doc.paths) throw new Error('especificação inválida')
        estado.hidden = true
        estado.removeAttribute('role')
        window.KemScalar.criar(alvo, {
          content: completar(doc),
          documentDownloadType: 'json',
          metaData: {
            title: 'Plataforma Kem — Documentação da API | Kem Soluções',
            description: 'Documentação da API da plataforma Kem Soluções: cursos, módulos, aulas, ofertas e parceiros.',
          },
        })
      })
      .catch(function () {
        mostrarErro()
      })
  }

  carregar()
})()
