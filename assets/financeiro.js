/* Aba "KemOS Financeiro": referência da KemOS API a partir de /openapi.yaml (deste repositório). */
(function () {
  'use strict'
  window.KemScalar.criar('#app', {
    url: '/openapi.yaml',
    documentDownloadType: 'yaml',
    metaData: {
      title: 'KemOS Financeiro — Documentação da API | Kem Soluções',
      description: 'Documentação da API do KemOS para integradores, ISPs e revendedores: Provisioning API e SGP → WhatsApp.',
    },
  })
})()
