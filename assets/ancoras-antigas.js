/*
 * Links antigos: até a criação do portal, a referência do KemOS ficava em "/" com âncoras do Scalar
 * (ex.: /#tag/avisos-do-sgp/POST/api/v1/whatsapp/sgp/{gateway_id}, /#description/autenticacao,
 * /#model/...). O "#..." não chega ao servidor, então o redirecionamento é feito aqui, antes de a
 * página Início aparecer. Arquivo separado (e não inline) por causa da CSP (script-src 'self').
 */
(function () {
  'use strict'
  function verificar() {
    var h = window.location.hash
    if (/^#(tag|tag-group|description|model|modelos|webhook|webhooks)(\/|$)/.test(h)) {
      window.location.replace('/financeiro' + h)
    }
  }
  verificar()
  window.addEventListener('hashchange', verificar)
})()
