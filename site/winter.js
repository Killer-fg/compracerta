let installEvent,nearby=[],radius=10
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e})
window.addEventListener('appinstalled',()=>document.querySelector('.install')?.remove())
async function installPhone(){
 if(installEvent){const e=installEvent;installEvent=null;await e.prompt();return}
 const d=document.createElement('dialog')
 d.innerHTML='<h2>Adicionar ao celular</h2><p>iPhone · Abra no Safari, toque em Compartilhar e em Adicionar à Tela de Início.</p><p>Android · Abra no Chrome, toque em ⋮ e escolha Adicionar à tela inicial ou Instalar aplicativo.</p><small>Use o link publicado em HTTPS.</small><button class="primary">Entendi</button>'
 document.body.append(d);d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal()
}
async function findMarkets(coords,button){
 try{
 const lat=+coords.latitude.toFixed(3),lon=+coords.longitude.toFixed(3)
 const r=await fetch('/api/near',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lat,lon}),signal:AbortSignal.timeout(23000)})
 if(!r.ok)throw Error()
 const rows=await r.json()
 if(!button.isConnected)return
 const rad=Math.PI/180
 nearby=rows.map(x=>({...x,km:12742*Math.asin(Math.sqrt(Math.sin((x.lat-lat)*rad/2)**2+Math.cos(lat*rad)*Math.cos(x.lat*rad)*Math.sin((x.lon-lon)*rad/2)**2))})).sort((a,b)=>a.km-b.km)
 render('near')
 }catch{if(button.isConnected){render(1);error('Busca indisponível. Tente no site publicado ou use a demonstração.')}}
}
function nearbyView(){
 const list=nearby.filter(x=>x.km<=radius).slice(0,40)
 return {title:'Mercados próximos',back:plan.length?'compare':1,body:'<p>Distância aproximada em linha reta · até 40 lojas</p><div class="choices">'+join([3,5,10,15],n=>choice('km',n,n+' km',radius===n))+'</div><small>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · Toque na loja para consultar registros do Open Prices.</small>'+(list.length?join(list,(x,i)=>btn('localShop:'+i,icon('store')+'<b>'+esc(x.name)+'<small>'+esc(x.address)+' · '+x.km.toFixed(1).replace('.',',')+' km</small></b>'+icon('chevron-right'),'row')):'<p>Sem lojas neste raio. Tente ampliar.</p>'),foot:plan.length?btn('compare','Voltar à simulação'):btn('skip','Planejar com preços simulados')}
}
async function localShop(i){
 const shop=nearby[i]
 render('localInfo')
 const area=$('realPrices')
 try{
 const r=await fetch('/api/prices?type='+shop.type+'&id='+shop.id,{signal:AbortSignal.timeout(19000)})
 if(!r.ok)throw Error()
 const rows=await r.json()
 area.innerHTML=rows.length?join(rows,x=>'<div class="line"><b>'+esc(x.name)+'<small>'+esc(x.date.split('-').reverse().join('/'))+'</small></b>'+money(x.price)+'</div>'):'Sem preços identificados em reais para esta unidade na consulta.'
 }catch{area.textContent='Não foi possível consultar os preços agora.'}
}
function winterView(p){
 if(p==='near')return nearbyView()
 if(p==='localInfo'){
 const x=nearby[detail]
 return {title:esc(x.name),back:'near',body:'<p>'+esc(x.address)+'</p><p><a href="https://www.openstreetmap.org/'+x.type+'/'+x.id+'" target="_blank" rel="noopener">Ver no mapa</a></p><small>Registros colaborativos do <a href="https://prices.openfoodfacts.org/" target="_blank" rel="noopener">Open Prices</a>. Confira a data. Valores históricos, fora do cálculo semanal.</small><div id="realPrices">Consultando…</div>',foot:btn('near','Outros mercados')}
 }
}
function winterClick(a,n){
 if(a==='install'){installPhone();return true}
 if(a==='km'){radius=n;render('near');return true}
 if(a==='localShop'){detail=n;localShop(n);return true}
 if(a==='locate'){render(1);return true}
 return false
}
