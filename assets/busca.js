/*
 * Busca global do cabeçalho: procura nas duas APIs ao mesmo tempo.
 *
 * Como funciona (tudo no navegador, sem serviço externo):
 *  - No primeiro foco no campo, baixa as especificações de window.KemAPIs (assets/apis.js):
 *      KemOS Financeiro → /openapi.yaml (lido com o js-yaml de vendor/js-yaml/)
 *      Plataforma Kem   → https://www.kemsolucoes.com.br/api/v1/openapi.json (em tempo real)
 *  - Monta um índice com: seções da introdução (títulos # e ## de info.description), tags e
 *    operações (método, caminho, resumo, descrição).
 *  - Cada resultado leva à aba certa com a âncora do Scalar 1.88:
 *      #description/<slug>   #tag/<slug-da-tag>   #tag/<slug-da-tag>/<MÉTODO><caminho>
 *    O slug segue a mesma regra do Scalar (ver slug() abaixo). O Scalar rola até a âncora ao abrir a
 *    página e também quando o "#" muda na mesma página.
 */
(function () {
  'use strict'

  var campo = document.getElementById('kem-busca-campo')
  var painel = document.getElementById('kem-busca-resultados')
  var status = document.getElementById('kem-busca-status')
  if (!campo || !painel || !window.KemAPIs) return

  var METODOS = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'trace']
  var MAX_POR_PRODUTO = 8

  var indice = null // [{ produto, nome, tipo, titulo, metodo, caminho, trilha, trecho, alvo, busca }]
  var carregando = null
  var falhas = []
  var itens = [] // resultados mostrados (elementos)
  var ativo = -1

  // ---------- Slug igual ao do Scalar 1.88 ----------
  // minúsculas, sem caracteres especiais (mantém letras com acento), espaços/_/- viram um só "-".
  function slug(texto) {
    return String(texto || '')
      .slice(0, 255)
      .trim()
      .normalize('NFC')
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
  }

  // Texto do título como o Scalar enxerga: sem `código`, sem **, sem links Markdown.
  function textoTitulo(md) {
    return md
      .replace(/`[^`]*`/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[*_~]/g, '')
      .trim()
  }

  function normalizar(s) {
    return String(s || '')
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
  }

  function resumir(md, max) {
    var t = String(md || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/^\s*>\s?/gm, '')
      .replace(/^#+\s+/gm, '')
      .replace(/\|/g, ' ')
      .replace(/`([^`]*)`/g, '$1')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[*_]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
    return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t
  }

  // Seções de um texto Markdown (títulos # e ##, fora de blocos de código)
  function secoes(md) {
    var out = []
    var emCodigo = false
    var atual = null
    String(md || '').split('\n').forEach(function (linha) {
      if (/^\s*```/.test(linha)) emCodigo = !emCodigo
      var m = !emCodigo && /^(#{1,2})\s+(.+?)\s*#*\s*$/.exec(linha)
      if (m) {
        atual = { nivel: m[1].length, titulo: textoTitulo(m[2]), corpo: '' }
        out.push(atual)
      } else if (atual) {
        atual.corpo += linha + '\n'
      }
    })
    return out
  }

  function montar(api, doc) {
    var lista = []
    var pagina = api.pagina

    secoes(doc.info && doc.info.description).forEach(function (s) {
      var sl = slug(s.titulo)
      if (!sl) return
      lista.push({
        produto: api.id, nome: api.nome, tipo: 'secao',
        titulo: s.titulo, trilha: 'Introdução', trecho: resumir(s.corpo, 120),
        alvo: pagina + '#description/' + sl,
        busca: normalizar(s.titulo + ' ' + s.corpo),
      })
    })

    var nomesTag = {}
    ;(doc.tags || []).forEach(function (t) {
      nomesTag[t.name] = t['x-displayName'] || t.name
    })
    // Tags usadas pelas operações (as tags só de agrupamento ficam de fora)
    var tagsUsadas = {}
    Object.keys(doc.paths || {}).forEach(function (caminho) {
      var item = doc.paths[caminho] || {}
      METODOS.forEach(function (m) {
        var op = item[m]
        if (!op || op['x-internal'] || op['x-scalar-ignore']) return
        var tag = (op.tags && op.tags[0]) || 'default'
        tagsUsadas[tag] = true
        var titulo = op.summary || op.operationId || m.toUpperCase() + ' ' + caminho
        lista.push({
          produto: api.id, nome: api.nome, tipo: 'operacao',
          titulo: titulo, metodo: m, caminho: caminho,
          trilha: nomesTag[tag] || tag,
          trecho: resumir(op.description, 110),
          alvo: pagina + '#tag/' + slug(tag) + '/' + m.toUpperCase() + caminho,
          busca: normalizar([titulo, m, caminho, nomesTag[tag] || tag, op.operationId, op.description].join(' ')),
        })
      })
    })
    ;(doc.tags || []).forEach(function (t) {
      if (!tagsUsadas[t.name]) return
      lista.push({
        produto: api.id, nome: api.nome, tipo: 'tag',
        titulo: nomesTag[t.name], trilha: 'Seção', trecho: resumir(t.description, 110),
        alvo: pagina + '#tag/' + slug(t.name),
        busca: normalizar(t.name + ' ' + nomesTag[t.name] + ' ' + (t.description || '')),
      })
    })
    return lista
  }

  // ---------- Carregar especificações ----------
  function carregarScript(src) {
    return new Promise(function (ok, erro) {
      var s = document.createElement('script')
      s.src = src
      s.onload = ok
      s.onerror = erro
      document.head.appendChild(s)
    })
  }

  function baixar(api) {
    var local = api.spec.charAt(0) === '/'
    var pedido = fetch(api.spec, { credentials: local ? 'same-origin' : 'omit' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status)
      return api.formato === 'json' ? r.json() : r.text()
    })
    if (api.formato !== 'yaml') return pedido
    var parser = window.jsyaml ? Promise.resolve() : carregarScript('/vendor/js-yaml/js-yaml.min.js')
    return Promise.all([pedido, parser]).then(function (r) {
      return window.jsyaml.load(r[0])
    })
  }

  function carregar() {
    if (carregando) return carregando
    carregando = Promise.all(
      window.KemAPIs.map(function (api) {
        return baixar(api).then(
          function (doc) { return montar(api, doc) },
          function () { falhas.push(api.nome); return [] }
        )
      })
    ).then(function (listas) {
      indice = [].concat.apply([], listas)
    })
    return carregando
  }

  // ---------- Procurar ----------
  function procurar(q) {
    var termos = normalizar(q).split(/\s+/).filter(Boolean)
    if (!termos.length) return []
    var achados = []
    indice.forEach(function (e) {
      var titulo = normalizar(e.titulo)
      var caminho = normalizar(e.caminho || '')
      var trilha = normalizar(e.trilha)
      var pontos = 0
      for (var i = 0; i < termos.length; i++) {
        var t = termos[i]
        if (e.busca.indexOf(t) === -1 && caminho.indexOf(t) === -1) return
        if (titulo.indexOf(t) === 0) pontos += 6
        else if (titulo.indexOf(t) !== -1) pontos += 4
        if (caminho.indexOf(t) !== -1) pontos += 3
        if (trilha.indexOf(t) !== -1) pontos += 2
        pontos += 1
      }
      if (e.tipo === 'tag') pontos += 1
      achados.push({ e: e, p: pontos })
    })
    achados.sort(function (a, b) { return b.p - a.p })
    return achados.map(function (a) { return a.e })
  }

  // ---------- Mostrar ----------
  // Escreve "texto" em "el" com <mark> nos termos (sem innerHTML com dados das especificações).
  function destacar(el, texto, termos) {
    var norm = normalizar(texto)
    var marcas = []
    termos.forEach(function (t) {
      var i = norm.indexOf(t)
      if (i !== -1) marcas.push([i, i + t.length])
    })
    marcas.sort(function (a, b) { return a[0] - b[0] })
    var pos = 0
    marcas.forEach(function (m) {
      if (m[0] < pos) return
      el.appendChild(document.createTextNode(texto.slice(pos, m[0])))
      var mk = document.createElement('mark')
      mk.textContent = texto.slice(m[0], m[1])
      el.appendChild(mk)
      pos = m[1]
    })
    el.appendChild(document.createTextNode(texto.slice(pos)))
  }

  function abrir(sim) {
    painel.hidden = !sim
    campo.setAttribute('aria-expanded', sim ? 'true' : 'false')
    if (!sim) {
      ativo = -1
      campo.removeAttribute('aria-activedescendant')
    }
  }

  function mensagem(texto) {
    painel.innerHTML = ''
    itens = []
    var p = document.createElement('p')
    p.className = 'kem-busca-vazio'
    p.textContent = texto
    painel.appendChild(p)
    abrir(true)
  }

  function criarItem(e, termos) {
    var a = document.createElement('a')
    a.className = 'kem-busca-item'
    a.href = e.alvo
    a.id = 'kem-busca-r' + itens.length
    a.setAttribute('role', 'option')
    a.setAttribute('aria-selected', 'false')
    a.tabIndex = -1
    var t = document.createElement('div')
    t.className = 'kem-busca-titulo'
    if (e.metodo) {
      var m = document.createElement('span')
      m.className = 'kem-busca-metodo ' + e.metodo
      m.textContent = e.metodo.toUpperCase()
      t.appendChild(m)
    }
    var tt = document.createElement('span')
    destacar(tt, e.titulo, termos)
    t.appendChild(tt)
    a.appendChild(t)
    var tr = document.createElement('div')
    tr.className = 'kem-busca-trilha'
    destacar(tr, e.caminho ? e.trilha + ' · ' + e.caminho : e.trilha, termos)
    a.appendChild(tr)
    if (e.trecho) {
      var tc = document.createElement('div')
      tc.className = 'kem-busca-trecho'
      tc.textContent = e.trecho
      a.appendChild(tc)
    }
    a.addEventListener('mousedown', function (ev) { ev.preventDefault() }) // mantém o foco no campo
    a.addEventListener('click', function (ev) {
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button !== 0) return // nova aba: deixa o navegador
      ev.preventDefault()
      ir(e.alvo)
    })
    return a
  }

  function render() {
    var q = campo.value.trim()
    if (!q) { abrir(false); status.textContent = ''; return }
    if (!indice) {
      mensagem('Carregando o índice…')
      carregar().then(render)
      return
    }
    var termos = normalizar(q).split(/\s+/).filter(Boolean)
    var todos = procurar(q)
    painel.innerHTML = ''
    itens = []
    ativo = -1
    campo.removeAttribute('aria-activedescendant')

    window.KemAPIs.forEach(function (api) {
      var doProduto = todos.filter(function (e) { return e.produto === api.id }).slice(0, MAX_POR_PRODUTO)
      if (!doProduto.length) return
      var grupo = document.createElement('div')
      grupo.setAttribute('role', 'group')
      var gid = 'kem-busca-g-' + api.id
      grupo.setAttribute('aria-labelledby', gid)
      var cab = document.createElement('div')
      cab.className = 'kem-busca-grupo'
      cab.id = gid
      cab.textContent = api.nome
      grupo.appendChild(cab)
      doProduto.forEach(function (e) {
        var a = criarItem(e, termos)
        grupo.appendChild(a)
        itens.push(a)
      })
      painel.appendChild(grupo)
    })

    if (!itens.length) {
      var vazio = document.createElement('p')
      vazio.className = 'kem-busca-vazio'
      vazio.textContent = 'Nada encontrado para "' + q + '".'
      painel.appendChild(vazio)
    }
    if (falhas.length) {
      var aviso = document.createElement('p')
      aviso.className = 'kem-busca-vazio'
      aviso.textContent = 'Não foi possível buscar em: ' + falhas.join(', ') + '.'
      painel.appendChild(aviso)
    }
    status.textContent = itens.length ? itens.length + ' resultados' : 'Nenhum resultado'
    abrir(true)
    if (itens.length) marcar(0)
  }

  function marcar(i) {
    if (ativo >= 0 && itens[ativo]) itens[ativo].setAttribute('aria-selected', 'false')
    ativo = i
    var el = itens[i]
    if (!el) return
    el.setAttribute('aria-selected', 'true')
    campo.setAttribute('aria-activedescendant', el.id)
    el.scrollIntoView({ block: 'nearest' })
  }

  function ir(alvo) {
    abrir(false)
    campo.blur()
    var url = new URL(alvo, window.location.href)
    if (url.pathname === window.location.pathname) {
      // Mesma aba: só troca o "#" e o Scalar rola até lá
      if (window.location.hash === url.hash) window.location.hash = ''
      window.location.hash = url.hash
    } else {
      window.location.assign(url.pathname + url.hash)
    }
  }

  // ---------- Eventos ----------
  var espera = null
  campo.addEventListener('focus', function () {
    carregar()
    if (campo.value.trim()) render()
  })
  campo.addEventListener('input', function () {
    clearTimeout(espera)
    espera = setTimeout(render, 80)
  })
  campo.addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowDown') {
      ev.preventDefault()
      if (painel.hidden) render()
      else if (itens.length) marcar((ativo + 1) % itens.length)
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault()
      if (itens.length) marcar((ativo - 1 + itens.length) % itens.length)
    } else if (ev.key === 'Enter') {
      if (itens[ativo]) {
        ev.preventDefault()
        ir(itens[ativo].getAttribute('href'))
      }
    } else if (ev.key === 'Escape') {
      if (!painel.hidden) { ev.preventDefault(); abrir(false) }
      else { campo.value = ''; campo.blur() }
    }
  })
  campo.addEventListener('blur', function () {
    setTimeout(function () { if (document.activeElement !== campo) abrir(false) }, 120)
  })
  // Atalho "/" para focar a busca (fora de campos de texto)
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== '/' || ev.ctrlKey || ev.metaKey || ev.altKey) return
    var el = document.activeElement
    var tag = el && el.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (el && el.isContentEditable)) return
    ev.preventDefault()
    campo.focus()
  })
})()
