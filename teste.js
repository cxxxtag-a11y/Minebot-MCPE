const test=require('node:test')
const assert=require('node:assert/strict')
const {EventEmitter}=require('node:events')
const {options,session,routine}=require('./bot')
const c=require('./config.json')
test('configuração',()=>{
 assert.throws(()=>options({...c,servidor:''},{}))
 assert.throws(()=>options(c,{MC_HOST:'localhost',MC_PORT:'67676'}))
 assert.equal(options(c,{MC_HOST:'localhost',MC_PORT:'19132'}).port,19132)
})
function fake(){return Object.assign(new EventEmitter(),{client:new EventEmitter(),disconnect(){}})}
test('entrada',async()=>{
 const b=fake(),p=session(b,c,true)
 b.client.emit('spawn')
 assert.equal((await p).code,0)
})
test('recusa',async()=>{
 const b=fake(),p=session(b,c,true)
 b.client.emit('disconnect',{message:'Recusa simulada'})
 assert.equal((await p).code,2)
})
test('baú e pulo',async()=>{
 const seq=[]
 const b={mineflayer:{findBlock:()=>({position:{}})},openContainer:async()=>({close:()=>seq.push('fechou')}),setControlState:(k,v)=>seq.push(v)}
 await routine(b,{pular:true,abrirBau:true},new AbortController().signal)
 assert.deepEqual(seq,['fechou',true,false])
})
