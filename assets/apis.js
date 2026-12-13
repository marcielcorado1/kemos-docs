/*
 * As APIs documentadas no portal (usado pela busca global e pelas abas).
 * Para adicionar um produto: crie a página (pasta com index.html), a aba no cabeçalho dos HTMLs
 * e uma entrada aqui.
 */
window.KemAPIs = [
  {
    id: 'financeiro',
    nome: 'KemOS Financeiro',
    pagina: '/financeiro',
    spec: '/openapi.yaml',
    formato: 'yaml',
  },
  {
    id: 'plataforma',
    nome: 'Plataforma Kem',
    pagina: '/plataforma',
    // Lido em tempo real no navegador: mudanças na plataforma aparecem sem novo deploy do portal.
    spec: 'https://www.kemsolucoes.com.br/api/v1/openapi.json',
    formato: 'json',
    baseUrl: 'https://www.kemsolucoes.com.br/api/v1',
  },
]
