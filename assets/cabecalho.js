/*
 * Cabeçalho do portal: botão de tema claro/escuro.
 * (As abas são links comuns no HTML; a busca fica em assets/busca.js.)
 */
(function () {
  'use strict'

  var botao = document.querySelector('.kem-tema')
  if (!botao || !window.KemTema) return

  function atualizar(modo) {
    var escuro = modo === 'dark'
    botao.setAttribute('aria-pressed', escuro ? 'true' : 'false')
    botao.setAttribute('title', escuro ? 'Usar tema claro' : 'Usar tema escuro')
  }

  atualizar(window.KemTema.atual())
  window.KemTema.aoMudar(atualizar)
  botao.addEventListener('click', function () {
    window.KemTema.alternar()
  })
})()
