import assert from 'node:assert/strict'
import { Client } from 'pg'

const base = 'http://127.0.0.1:3000'
const adminUrl = process.env.CAMINHOS_TEST_ADMIN_URL
const appUrl = process.env.INTAKE_DATABASE_URL
for (const url of [adminUrl,appUrl]) assert.equal(new URL(url).hostname,'127.0.0.1','DB must be local')
const fixture = {
  name:'Pessoa fictícia', email:'fixture@example.invalid', phone:'00000000000', locality:'Local fictício', relationship:'Teste',
}
const submissions = { ...fixture, type:'sugestao', details:{assunto:'Teste',sugestao:"Texto sintético com apóstrofo '"}, notes:'Nota de teste',consent:true }
const demands = { ...fixture, manifestationType:'Sugestão', topic:'Teste', territorialReference:'Referência fictícia', report:'Relato sintético para teste de persistência e protocolo.', consent:true }
const protocols = []
const blocked = process.argv.includes('--preview-blocked')
for (const [path, payload] of Object.entries({submissions,demands})) {
  const post = async (body) => {
    const response = await fetch(`${base}/api/${path}`, {method:'POST',headers:{'content-type':'application/json'},body})
    return [response.status, await response.json()]
  }
  if (blocked) {
    const [status, result] = await post(JSON.stringify(payload))
    assert.equal(status,503); assert.ok(!result.protocol); continue
  }
  const [invalid, notStored] = await post(JSON.stringify({...payload,consent:false}))
  assert.equal(invalid,400); assert.ok(!notStored.protocol)
  const [oversize, tooLarge] = await post(JSON.stringify({...payload,notes:'z'.repeat(70_000)}))
  assert.equal(oversize,413); assert.ok(!tooLarge.protocol)
  const [ok, result] = await post(JSON.stringify(payload))
  assert.equal(ok,201); assert.match(result.protocol, /^(CAM|DEM)-\d{4}-[A-F0-9]{8}$/)
  protocols.push(result.protocol)
}
// CI-only independent observation of synthetic data. App uses a different role.
const admin = new Client({connectionString:adminUrl})
const app = new Client({connectionString:appUrl})
await admin.connect(); await app.connect()
try {
  if (blocked) {
    assert.equal((await admin.query('select count(*)::int as n from public.submissions')).rows[0].n,1)
    assert.equal((await admin.query('select count(*)::int as n from public.demands')).rows[0].n,1)
    console.log('Preview bloqueado mesmo com conexão fictícia configurada.')
  } else {
    const submission = await admin.query('select protocol, name, details, status, consented_at from public.submissions where protocol=$1',[protocols[0]])
  assert.equal(submission.rowCount,1)
  assert.equal(submission.rows[0].name,fixture.name)
  assert.deepEqual(submission.rows[0].details,submissions.details)
  assert.equal(submission.rows[0].status,'pending'); assert.ok(submission.rows[0].consented_at)
  const demand = await admin.query('select protocol, topic, report, status, consented_at from public.demands where protocol=$1',[protocols[1]])
  assert.equal(demand.rowCount,1); assert.equal(demand.rows[0].report,demands.report)
  assert.equal(demand.rows[0].status,'received'); assert.ok(demand.rows[0].consented_at)
  assert.equal((await admin.query('select count(*)::int as n from public.submissions')).rows[0].n,1)
  assert.equal((await admin.query('select count(*)::int as n from public.demands')).rows[0].n,1)
  for (const sql of ['select name from public.submissions','select report from public.demands','delete from public.demands','update public.submissions set status=\'approved\'']) {
    await assert.rejects(app.query(sql), error=>error.code==='42501')
  }
  }
} finally { await app.end(); await admin.end() }
console.log('PostgreSQL isolado: protocolos confirmados, valores/consentimento persistidos e leitura/deleção/alteração privadas negadas.')
