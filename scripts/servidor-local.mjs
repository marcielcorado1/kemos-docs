#!/usr/bin/env node
/*
 * Servidor local para ver o portal como na Vercel.
 * Aplica do vercel.json: headers, redirects, rewrites e trailingSlash: false
 * (pasta com index.html é servida sem a barra final: /plataforma).
 *
 * Uso:  node scripts/servidor-local.mjs [porta]     (padrão 8080)
 * Sem dependências: só Node 18+.
 */
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { join, extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = resolve(fileURLToPath(new URL('..', import.meta.url)))
const porta = Number(process.argv[2] || process.env.PORT || 8080)
const config = JSON.parse(await readFile(join(raiz, 'vercel.json'), 'utf8'))

const tipos = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.yaml': 'application/yaml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
}

// Converte o "source" do vercel.json (sintaxe path-to-regexp simples) em RegExp.
function paraRegex(source) {
  let re = ''
  for (let i = 0; i < source.length; i++) {
    const c = source[i]
    if (c === '(') {
      // grupo regex literal: copia até o parêntese que fecha
      let nivel = 0
      let j = i
      for (; j < source.length; j++) {
        if (source[j] === '\\') { j++; continue }
        if (source[j] === '(') nivel++
        if (source[j] === ')' && --nivel === 0) break
      }
      re += source.slice(i, j + 1)
      i = j
    } else if (c === ':') {
      const m = /^:(\w+)(\*)?/.exec(source.slice(i))
      re += m[2] ? '(.*)' : '([^/]+)'
      i += m[0].length - 1
    } else {
      re += c.replace(/[.*+?^${}|[\]\\/]/g, '\\$&')
    }
  }
  return new RegExp('^' + re + '$')
}

const headers = (config.headers || []).map((h) => ({ re: paraRegex(h.source), list: h.headers }))
const redirects = (config.redirects || []).map((r) => ({ re: paraRegex(r.source), ...r }))
const rewrites = (config.rewrites || []).map((r) => ({ re: paraRegex(r.source), ...r }))

async function arquivo(caminho) {
  const abs = resolve(join(raiz, caminho))
  if (abs !== raiz && !abs.startsWith(raiz + sep)) return null
  try {
    const s = await stat(abs)
    if (s.isFile()) return abs
    if (s.isDirectory()) {
      const idx = join(abs, 'index.html')
      if ((await stat(idx).catch(() => null))?.isFile()) return idx
    }
  } catch {}
  return null
}

function aplicaHeaders(res, path) {
  for (const h of headers) if (h.re.test(path)) for (const { key, value } of h.list) res.setHeader(key, value)
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')
  let path = decodeURIComponent(url.pathname)

  // trailingSlash: false
  if (config.trailingSlash === false && path.length > 1 && path.endsWith('/')) {
    res.writeHead(308, { Location: path.replace(/\/+$/, '') + url.search })
    return res.end()
  }
  for (const r of redirects) {
    const m = r.re.exec(path)
    if (m) {
      const destino = r.destination.replace(/\$(\d)/g, (_, n) => m[Number(n)] || '')
      res.writeHead(r.permanent === false ? 307 : 308, { Location: destino + url.search })
      return res.end()
    }
  }
  let alvo = path
  for (const r of rewrites) if (r.re.test(path)) { alvo = r.destination; break }

  const abs = await arquivo(alvo)
  aplicaHeaders(res, path)
  if (!abs) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    return res.end('404 — não encontrado')
  }
  if (!res.hasHeader('Content-Type')) res.setHeader('Content-Type', tipos[extname(abs)] || 'application/octet-stream')
  res.writeHead(200)
  res.end(req.method === 'HEAD' ? undefined : await readFile(abs))
}).listen(porta, () => console.log(`Portal em http://localhost:${porta}/`))
