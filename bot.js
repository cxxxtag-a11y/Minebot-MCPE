'use strict'
const timers = require('node:timers/promises')
const path = require('node:path')
function options(c, env=process.env) {
  const host=(env.MC_HOST||c.servidor||'').trim()
  const port=Number(env.MC_PORT||c.porta)
  const username=(env.MC_USERNAME||c.nick||'').trim()
  const version=(env.MC_VERSION||c.versao||'').trim()
  if(!/^[a-z0-9][a-z0-9._-]*$/i.test(host) && !require('net').isIPv6(host)) throw Error('Informe o servidor sem a porta em config.json.')
  if(!Number.isInteger(port)||port<1||port>65535) throw Error('Porta inválida.')
  if(!/^[a-z0-9_]{3,16}$/i.test(username)) throw Error('Confira o nick.')
  if(!c.offline && env.GITHUB_ACTIONS) throw Error('Para login Microsoft use o iniciador local.')
  return {host,port,username,offline:c.offline,profilesFolder:path.join(__dirname,'.perfil'),loggingEnabled:false,...(version?{version}:{})}
}
async function routine(bot,c,signal){
  const wait=ms=>timers.setTimeout(ms,undefined,{signal})
  if(c.abrirBau){
    try {
      const block=bot.mineflayer.findBlock({matching:b=>b && /^(minecraft:)?chest$/.test(b.name),maxDistance:4})
      if(block && !signal.aborted){
        const chest=await bot.openContainer(block.position)
        await wait(2000)
        chest.close()
        console.log('Baú fechado.')
      }
    } catch(e){if(!signal.aborted) console.warn('Baú indisponível.',e.message)}
  }
  if(c.pular && !signal.aborted){
    bot.setControlState('jump',true)
    try{await wait(500)}finally{if(!signal.aborted)bot.setControlState('jump',false)}
  }
}
function session(bot,c,test){
  return new Promise(resolve=>{
    const ctrl=new AbortController()
    let interval,busy=false,entered=false
    const timeout=setTimeout(()=>end('Tempo esgotado.',1),c.offline?60000:180000)
    function end(msg,code){
      if(ctrl.signal.aborted)return
      ctrl.abort()
      clearInterval(interval)
      clearTimeout(timeout)
      console.log(msg)
      try{bot.disconnect()}catch{}
      resolve({code,entered})
    }
    bot.client.once('spawn',()=>{
      if(ctrl.signal.aborted)return
      entered=true
      clearTimeout(timeout)
      console.log('Entrou no mapa Bedrock.')
      if(test)return end('Teste concluído.',0)
      interval=setInterval(async()=>{
        if(busy)return
        busy=true
        try{await routine(bot,c,ctrl.signal)}catch(e){if(!ctrl.signal.aborted)console.warn(e.message)}finally{busy=false}
      },45000)
    })
    const error=e=>end(e.message||String(e),/version|protocol|auth|login/i.test(e.message)?2:1)
    bot.on('error',error)
    bot.client.on('error',error)
    bot.client.once('disconnect',p=>end(p?.message||'Servidor encerrou a sessão.',2))
    bot.client.once('close',()=>end('Conexão fechada.',1))
  })
}
async function main(){
  const c=require('./config.json')
  const opts=options(c)
  const {createBot}=require('prismarine-bedrock')
  const test=process.argv.includes('--test')
  let failures=0
  while(true){
    const {code,entered}=await session(createBot({...opts}),c,test)
    if(test||code!==1)return code
    failures=entered?0:failures+1
    if(failures>=3)return 1
    console.log('Reconectando em 25 segundos.')
    await timers.setTimeout(25000)
  }
}
if(require.main===module)main().then(code=>process.exit(code)).catch(e=>{console.error(e.message);process.exit(1)})
module.exports={options,session,routine}
