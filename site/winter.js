let installEvent,nearby=[],radius=10,lastPosition=null
const googleId=''
function googleSignIn(){
 if(!googleId){
 const section=app.querySelector('section')
 if(section)section.insertAdjacentHTML('afterbegin','<div class="note">Continuar com Google será ativado após configurar o ID público e publicar um novo deploy.</div>')
 return
 }
 const box=document.createElement('div')
 app.querySelector('section').prepend(box)
 function mount(){
 if(!box.isConnected)return
 google.accounts.id.initialize({client_id:googleId,callback:async({credential})=>{
 try{
 const r=await fetch('/api/google',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({credential})})
 if(!r.ok)throw Error()
 const g=await r.json()
 if(!box.isConnected)return
 const old=Object.keys(profiles).find(k=>profiles[k].meta?.googleSub===g.sub)
 reset()
 if(old){user=old;({s,plan,checks,count,meta}=structuredClone(profiles[old]))}
 else{user=g.name||g.email;while(user in profiles)user+=' Google';meta.googleSub=g.sub;meta.email=g.email;save()}
 loc=meta.addresses[meta.selected]||'Região de demonstração';render(plan.length?'start':1)
 if(plan.length)remind()
 }catch{error('Falha ao verificar o Google. Tente novamente.')}
 }})
 google.accounts.id.renderButton(box,{text:'continue_with',locale:'pt-BR',size:'large',shape:'pill'})
 }
 if(window.google?.accounts)return mount()
 const script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.onload=mount;script.onerror=()=>error('Google indisponível.');document.head.append(script)
}
function mobileHint(){
 if(matchMedia('(pointer:coarse)').matches||matchMedia('(display-mode:standalone)').matches){
 const splash=document.createElement('div')
 splash.className='splash';splash.setAttribute('role','status')
 splash.innerHTML='<img src="p0-192.png" width="116" alt="CompraCerta"><b>Entrando…</b><progress></progress>'
 document.body.append(splash);setTimeout(()=>splash.remove(),950)
 }
 if(!matchMedia('(pointer:coarse)').matches||matchMedia('(display-mode: standalone)').matches||navigator.standalone)return
 try{if(localStorage.ccInstallHint)return;localStorage.ccInstallHint='1'}catch{return}
 const hint=document.createElement('button');hint.className='phoneHint';hint.textContent='Adicionar CompraCerta à tela inicial  ↗'
 hint.onclick=()=>{hint.remove();installPhone()};app.append(hint);setTimeout(()=>hint.remove(),6500)
}
function motion(from,to){
 const tabs=['start','plan','list','compare','profile'],a=tabs.indexOf(from),b=tabs.indexOf(to)
 if(a<0||b<0||a===b||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 app.querySelector('section').animate([{transform:'translateX('+Math.sign(b-a)*65+'%)',opacity:.3},{transform:'none',opacity:1}],{duration:290,easing:'cubic-bezier(.2,.75,.25,1)'})
 const nav=app.querySelector('nav')
 nav.style.setProperty('--travel',(a-b)*143+'%')
 nav.classList.add('sliding')
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e})
window.addEventListener('appinstalled',()=>document.querySelector('.install')?.remove())
async function installPhone(){
 if(navigator.share&&location.protocol==='https:'&&(/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)){
 try{await navigator.share({title:'CompraCerta',url:location.origin+location.pathname});return}catch(e){if(e.name==='AbortError')return}
 }
 if(installEvent){const e=installEvent;installEvent=null;await e.prompt();return}
 const d=document.createElement('dialog')
 d.innerHTML='<h2>Adicionar ao celular</h2><p>iPhone · Abra no Safari, toque em Compartilhar e em Adicionar à Tela de Início.</p><p>Android · Abra no Chrome, toque em ⋮ e escolha Adicionar à tela inicial ou Instalar aplicativo.</p><small>Use o link publicado em HTTPS.</small><button class="primary">Entendi</button>'
 document.body.append(d);d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal()
}
async function findMarkets(coords,button){
 try{
 const lat=+coords.latitude.toFixed(3),lon=+coords.longitude.toFixed(3)
 lastPosition={lat,lon}
 const r=await fetch('/api/near',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lat,lon}),signal:AbortSignal.timeout(23000)})
 if(!r.ok)throw Error()
 const rows=await r.json()
 if(!button.isConnected)return
 const rad=Math.PI/180
 nearby=rows.map(x=>({...x,km:12742*Math.asin(Math.sqrt(Math.sin((x.lat-lat)*rad/2)**2+Math.cos(lat*rad)*Math.cos(x.lat*rad)*Math.sin((x.lon-lon)*rad/2)**2))})).sort((a,b)=>a.km-b.km)
 render('near')
 }catch(e){if(button.isConnected){button.disabled=false;button.textContent='Tentar busca novamente';render('near')}}
}
function nearbyLogo(x){
 const name=x.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 const i=['assai','atacadao','carrefour','extra'].findIndex(t=>name.split(/[^a-z0-9]+/).includes(t))
 return i<0?'<span style="background:#e1f7e9;color:#00662d;border-radius:14px;padding:12px">'+icon('store')+'</span>':brand(i)
}
function pricesFor(shop){
 if(!shop.request)shop.request=fetch('/api/prices?type='+shop.type+'&id='+shop.id,{signal:AbortSignal.timeout(19000)}).then(r=>{
 if(!r.ok)throw Error()
 return r.json()
 }).catch(e=>{delete shop.request;throw e})
 return shop.request
}
async function previews(list,start){
 for(let i=start;i<Math.min(6,list.length);i+=2){
 const label=$('priceHint'+i)
 if(!label||nearby[i]!==list[i])return
 try{
 const [first]=await pricesFor(list[i])
 label.textContent=first?first.name+' · '+money(first.price)+' · '+first.date.split('-').reverse().join('/'):'Sem preços registrados em reais'
 }catch{label.textContent='Consulta indisponível · Toque para tentar'}
 }
}
function nearbyView(){
 const list=nearby.filter(x=>x.km<=radius).slice(0,40)
 queueMicrotask(()=>{previews(list,0);previews(list,1)})
 return {title:'Mercados próximos',back:plan.length?'compare':1,body:'<p>'+esc(loc)+'</p><p>Distância aproximada em linha reta · até 40 lojas</p><div class="choices">'+join([3,5,10,15],n=>choice('km',n,n+' km',radius===n))+'</div><small>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · Open Prices · Registros históricos por produto. Toque para ver detalhes.</small>'+(list.length?join(list,(x,i)=>btn('localShop:'+i,nearbyLogo(x)+'<b>'+esc(x.name)+'<small>'+esc(x.address)+' · '+x.km.toFixed(1).replace('.',',')+' km</small><small class="green" id="priceHint'+i+'">'+(i<6?'Consultando preços…':'Toque para consultar')+'</small></b>'+icon('chevron-right'),'row')):'<p>Serviço de mercados indisponível agora. Sua posição foi obtida.</p>'+(lastPosition?'<a class="row" target="_blank" rel="noopener" href="https://www.openstreetmap.org/#map=15/'+lastPosition.lat+'/'+lastPosition.lon+'">Ver mercados no mapa ↗</a>':'')),foot:plan.length?btn('compare','Voltar à simulação'):btn('skip','Planejar com preços simulados')}
}
async function localShop(i){
 const shop=nearby[i]
 render('localInfo')
 const area=$('realPrices')
 try{
 const rows=await pricesFor(shop)
 area.innerHTML=rows.length?join(rows,x=>'<div class="line"><b>'+esc(x.name)+'<small>'+esc(x.date.split('-').reverse().join('/'))+'</small></b>'+money(x.price)+'</div>'):'Sem preços identificados em reais para esta unidade na consulta.'
 }catch{area.textContent='Não foi possível consultar os preços agora.'}
}
let catalogBack='near'
const networks=['Prezunic','Savegnago','Super Nosso','Super Muffato']
function searchBrazil(){
 const q=$('productQ').value.trim()
 if(!/^[\p{L}\d][\p{L}\d -]{1,39}$/u.test(q))return error('Digite o nome do produto com 2 a 40 caracteres.')
 error('')
 $('brResults').innerHTML=join(networks,(name,i)=>'<h3>'+name+'</h3><div id="br'+i+'">Consultando…</div>')
 networks.forEach(async(name,i)=>{
 const el=$('br'+i)
 try{
 const r=await fetch('/api/catalog?store='+i+'&q='+encodeURIComponent(q),{signal:AbortSignal.timeout(13000)})
 if(!r.ok)throw Error()
 const items=await r.json()
 el.innerHTML=items.length?join(items,x=>'<a class="line" style="color:#00692c" target="_blank" rel="noopener noreferrer" href="'+esc(x.link)+'"><b>'+esc(x.name)+'</b>'+money(x.price)+'</a>'):'Nenhum preço disponível para este termo.'
 }catch{el.textContent='Catálogo indisponível agora.'}
 })
}
function winterView(p){
 if(p==='catalog')return {title:'Preços online no Brasil',back:catalogBack,body:'<small>Preços dos sites das redes. Podem variar por CEP e embalagem. Não entram no total da semana.</small>'+field('Produto','productQ','value="arroz" maxlength="40"')+btn('brSearch','Pesquisar nas 4 redes')+'<div id="brResults"></div><h3>Outras fontes</h3><a class="row" target="_blank" rel="noopener" href="https://www.redeconomia.com.br/">Rede Economia · Ofertas ↗</a><a class="row" target="_blank" rel="noopener" href="https://menorpreco.notaparana.pr.gov.br/">Menor Preço · Paraná ↗</a><a class="row" target="_blank" rel="noopener" href="https://nfg.sefaz.rs.gov.br/site/MenorPreco.aspx">Nota Fiscal Gaúcha ↗</a>'}
 if(p==='near')return nearbyView()
 if(p==='localInfo'){
 const x=nearby[detail]
 return {title:esc(x.name),back:'near',body:'<p>'+esc(x.address)+'</p><p><a href="https://www.openstreetmap.org/'+x.type+'/'+x.id+'" target="_blank" rel="noopener">Ver no mapa</a></p><small>Registros colaborativos do <a href="https://prices.openfoodfacts.org/" target="_blank" rel="noopener">Open Prices</a>. Confira a data. Valores históricos, fora do cálculo semanal.</small><div id="realPrices">Consultando…</div>',foot:btn('near','Outros mercados')}
 }
}
function winterClick(a,n){
 if(a==='catalog'){catalogBack=page;render('catalog');searchBrazil();return true}
 if(a==='brSearch'){searchBrazil();return true}
 if(a==='install'){installPhone();return true}
 if(a==='km'){radius=n;render('near');return true}
 if(a==='localShop'){detail=n;localShop(n);return true}
 if(a==='locate'){render(1);return true}
 return false
}
