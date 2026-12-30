import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'

const records = []
let reject = false
const stub = createServer(async (req, res) => {
  try {
    assert.equal(req.method, 'POST')
    assert.ok(['/rest/v1/submissions','/rest/v1/demands'].includes(req.url))
    assert.equal(req.headers.authorization, 'Bearer fixture-key-no-real-access')
    let body = ''
    for await (const chunk of req) body += chunk
    const record = JSON.parse(body)
    if (reject) { res.writeHead(503); return res.end('fixture storage unavailable') }
    records.push(record)
    res.writeHead(201, { 'content-type':'application/json' })
    res.end(JSON.stringify([{protocol:record.protocol}]))
  } catch { res.writeHead(500); res.end() }
})
await new Promise((resolve,reject) => { stub.once('error',reject); stub.listen(3101,'127.0.0.1',resolve) })
const env = {...process.env, SUPABASE_URL:'http://127.0.0.1:3101',SUPABASE_SERVICE_ROLE_KEY:'fixture-key-no-real-access'}
for (const key of ['INTAKE_STORAGE_PROVIDER','INTAKE_DATABASE_URL','VERCEL_ENV','NEXT_PUBLIC_SUPABASE_URL']) delete env[key]
const server = spawn(process.execPath,['node_modules/next/dist/bin/next','start','--port','3001','--hostname','127.0.0.1'], {env,stdio:'inherit'})
try {
  let ready = false
  for (let i=0; i<50 && !ready; i++) {
    try { ready = (await fetch('http://127.0.0.1:3001/')).ok } catch { await new Promise(r=>setTimeout(r,500)) }
  }
  assert.ok(ready)
  const fixture = {name:'Pessoa fictícia',email:'fixture@example.invalid',phone:'00000000000',locality:'Teste',relationship:'Teste',type:'sugestao',details:{assunto:'Teste'},manifestationType:'Sugestão',topic:'Teste',report:'Relato sintético para testar o contrato anterior.',consent:true}
  for (const path of ['submissions','demands']) {
    const post = () => fetch('http://127.0.0.1:3001/api/'+path, {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(fixture)})
    const res = await post(); assert.equal(res.status,201); const json=await res.json(); assert.equal(json.protocol,records.at(-1).protocol)
    reject=true
    const fail=await post(); assert.equal(fail.status,503); assert.ok(!(await fail.json()).protocol)
    reject=false
  }
  assert.equal(records.length,2)
  console.log('Provider padrão Supabase: gravações fictícias confirmadas pelo stub local; indisponibilidade devolve 503 sem protocolo.')
} finally { server.kill('SIGTERM'); stub.close() }
