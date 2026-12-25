const fs=require('node:fs')
const url=(process.env.CAKTO_CHECKOUT_URL||'').trim()
if(url&&!/^https:\/\/pay\.cakto\.com\.br\/[a-zA-Z0-9_-]+$/.test(url))throw Error('Use somente o link público da oferta Cakto, sem parâmetros.')
fs.cpSync('site','dist',{recursive:true})
let js=fs.readFileSync('site/plus.js','utf8')
if(url){
 js=js.replace("const checkoutCakto=''","const checkoutCakto="+JSON.stringify(url)).replace('Ver prévia do checkout','Abrir checkout').replace('O beta segue disponível mesmo após as três buscas. Nenhuma cobrança será feita.','O beta é gratuito. Uma compra no checkout externo gera cobrança real.').replace('Seu teste é grátis','Assinatura opcional')
}
fs.writeFileSync('dist/plus.js',js)
const clientId=process.env.GOOGLE_CLIENT_ID?.trim()
if(clientId){
 if(!/^[\w-]+\.apps\.googleusercontent\.com$/.test(clientId))throw Error('Confira GOOGLE_CLIENT_ID')
 fs.writeFileSync('dist/winter.js',fs.readFileSync('site/winter.js','utf8').replace("const googleId=''","const googleId="+JSON.stringify(clientId)))
}
