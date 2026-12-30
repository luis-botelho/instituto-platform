import assert from 'node:assert/strict'
const base = process.env.BASE_URL || 'http://127.0.0.1:3000'
assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(new URL(base).hostname), 'Smoke de escrita só pode rodar em loopback.')
for (const path of ['/', '/observatorio', '/participar', '/demandas', '/mapa', '/experiencias', '/instituto']) {
  const res = await fetch(base + path)
  assert.equal(res.status, 200, path)
  const html = await res.text()
  assert.ok(!html.includes('https://observatoriomambucaba.com.br/observatorio-mambucaba/'), 'link externo indisponível')
  if (path === '/') {
    assert.ok(html.includes('Navegação principal'))
    assert.ok(!html.includes('Três formas de transformar'))
  }
  if (path === '/observatorio') assert.ok(html.includes('Site externo indisponível'))
}
const legacy = await fetch(base + '/caminhos', {redirect:'manual'})
assert.equal(legacy.status, 308)
assert.equal(new URL(legacy.headers.get('location'), base).pathname, '/')
const sitemap = await (await fetch(base + '/sitemap.xml')).text()
assert.ok(sitemap.includes('https://caminhosdemambucaba.live/observatorio'))
assert.ok(!sitemap.includes('https://caminhosdemambucaba.live/caminhos<'))
const fixtures = {
  demands: {name:'Teste fictício',email:'teste@example.invalid',locality:'Teste',manifestationType:'Sugestão',topic:'Teste',report:'Relato sintético para teste isolado da resposta da API.',consent:true},
  submissions: {name:'Teste fictício',email:'teste@example.invalid',phone:'00000000000',locality:'Teste',type:'atrativo',relationship:'Teste',details:{nome_atrativo:'Teste'},consent:true},
}
for (const [path, fixture] of Object.entries(fixtures)) {
  async function post(body) {
    const res = await fetch(base + '/api/' + path, {method:'POST',headers:{'Content-Type':'application/json'},body})
    return [res.status, await res.json()]
  }
  for (const [body, expected] of [['{',400],[JSON.stringify({...fixture, consent:false}),400],[JSON.stringify({...fixture, notes:'x'.repeat(70000)}),413],[JSON.stringify(fixture),503]]) {
    const [status, result] = await post(body)
    assert.equal(status, expected, path)
    assert.ok(result.error)
    assert.ok(!result.protocol)
  }
}
console.log('Smoke: rotas públicas, alias, sitemap e falhas de API passaram.')
