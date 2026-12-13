/*
 * Tema claro/escuro do portal. Carregado no <head> (antes de pintar a página) para não piscar.
 * - Escolha salva em localStorage ("kem-tema": "light" | "dark"), vale para todas as abas.
 * - Sem escolha salva, segue o sistema (prefers-color-scheme) e acompanha mudanças dele.
 * - Outras partes (botão do cabeçalho, Scalar) usam window.KemTema.
 */
(function () {
  'use strict'

  var CHAVE = 'kem-tema'
  var raiz = document.documentElement
  var midia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null
  var ouvintes = []

  function salvo() {
    try {
      var v = window.localStorage.getItem(CHAVE)
      return v === 'dark' || v === 'light' ? v : null
    } catch (e) {
      return null
    }
  }
  function doSistema() {
    return midia && midia.matches ? 'dark' : 'light'
  }

  var atual = salvo() || doSistema()

  function aplicar(modo) {
    atual = modo
    raiz.classList.toggle('kem-escuro', modo === 'dark')
    raiz.classList.toggle('kem-claro', modo !== 'dark')
    for (var i = 0; i < ouvintes.length; i++) {
      try { ouvintes[i](modo) } catch (e) { /* um ouvinte com erro não derruba os outros */ }
    }
  }

  aplicar(atual)

  if (midia) {
    var aoMudarSistema = function () {
      if (!salvo()) aplicar(doSistema())
    }
    if (midia.addEventListener) midia.addEventListener('change', aoMudarSistema)
    else if (midia.addListener) midia.addListener(aoMudarSistema)
  }

  // Outra aba do portal mudou o tema: acompanha
  window.addEventListener('storage', function (e) {
    if (e.key === CHAVE) aplicar(salvo() || doSistema())
  })

  window.KemTema = {
    atual: function () { return atual },
    definir: function (modo) {
      try { window.localStorage.setItem(CHAVE, modo) } catch (e) {}
      aplicar(modo)
    },
    alternar: function () {
      this.definir(atual === 'dark' ? 'light' : 'dark')
    },
    aoMudar: function (fn) { ouvintes.push(fn) },
  }
})()
