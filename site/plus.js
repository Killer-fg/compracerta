const fresh=()=>({addresses:[],selected:0,history:[],recent:[],purchases:[],later:0})
let meta=fresh(),stockDraft=[],returnPage='profile'
const food=i=>'<span class="food" aria-hidden="true" style="background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100/3+'%"></span>'
const product=k=>products[k][0]+(['','','','','','Tipo 1 · Vale Claro','Preto · Vale Claro','Grão Bom','Filé · Campo Sul','Branco · Campo Sul','Tilápia · Rio Azul','Extra virgem · Olival','Refinado · Mar Claro'][k]?'<small>'+['','','','','','Tipo 1 · Vale Claro','Preto · Vale Claro','Grão Bom','Filé · Campo Sul','Branco · Campo Sul','Tilápia · Rio Azul','Extra virgem · Olival','Refinado · Mar Claro'][k]+'</small>':'')
const ingredient=(k,v)=>'<div class="line">'+food(k)+'<b>'+products[k][0]+(s.pantry.includes(+k)?'<small>Já tenho em casa</small>':'')+'</b>'+quantity(k,v)+'</div>'
function archivePlan(){
 meta.active=Date.now()
 meta.history.unshift(structuredClone({date:meta.active,s,plan}))
 meta.history.length=Math.min(20,meta.history.length)
}
function remember(id){
 meta.recent=[id,...meta.recent.filter(x=>x!==id)].slice(0,8);save()
}
function dashboard(best,high,q){
 const month=d=>new Date(d).toLocaleDateString('pt-BR',{year:'numeric',month:'long'})
 const sum=items=>money(items.reduce((a,b)=>a+b.value,0))
 const arrow=icon('chevron-right')
 const row=(action,symbol,text)=>btn(action,icon(symbol)+'<b>'+text+'</b>'+arrow,'row')
 const latest=meta.recent[0]
 return `<div class="mast"><img src="p0-192.png" alt="">Compra<span class="green">Certa</span></div>
 <h2>Olá, ${esc(user||'visitante')}! 👋</h2><p>Aqui está um resumo da sua conta 👇</p>
 <div class="savings"><span class="purse">${icon('wallet')}</span><div>Economia estimada em ${month(Date.now())}<strong>${sum(meta.purchases.filter(x=>month(x.date)===month(Date.now())))}</strong>${icon('trending-up')} Desde o início · ${sum(meta.purchases)}</div>
 <svg class="bars" viewBox="0 0 60 60" fill="currentColor" stroke="none"><rect x="3" y="45" width="11" height="14" rx="2"/><rect x="23" y="34" width="11" height="25" rx="2"/><rect x="43" y="22" width="11" height="37" rx="2"/><path d="M3 37 Q27 28 43 9L36 7 55 1 54 19 48 14 Q28 32 3 37"/></svg></div>
 <h3>${icon('shopping-cart')} Suas compras</h3>`+
 btn('compare',brand(best.i)+'<b>'+shops[best.i][0]+' · '+money(best.sum)+'<small>'+icon('circle-check')+' Economia possível de '+money(high-best.sum)+'</small></b>'+arrow,'row firstBuy')+
 row('list','shopping-basket','Lista de compras · '+checks.length+'/'+Object.keys(q).length)+row('edit','sliders-horizontal','Ajustar meu plano')+
 '<h3>'+icon('notebook-text')+' Receitas recentes '+btn('allrecent','Ver todas →','link')+'</h3><div class="recentBar">'+
 (latest===undefined?btn('plan',icon('book-check')+'Abra uma receita no plano semanal',''):btn('recall:'+latest,plate(latest)+meals[latest][0],''))+btn('profile','Meu perfil','primary')+'</div><small class="center">Simulação · Economia sobre a loja mais cara</small>'
}
function recordButton(){
 return meta.purchases.some(x=>x.id===meta.active)?btn('undo','Desfazer registro desta semana','link'):btn('record','Registrar compra simulada')
}
function extraView(p){
 if(p==='allrecent')return {title:'Receitas recentes',back:'start',body:meta.recent.length?join(meta.recent,id=>btn('recall:'+id,plate(id)+'<b>'+meals[id][0]+'</b>'+icon('chevron-right'),'row')):btn('plan','Ver plano semanal')}
 if(p==='pantry'||p==='stock'){
 const q=p==='stock'?totals(plan,s,true).q:null
 return {title:'Já tenho em casa',back:q?'list':3,body:'<p>Marque o que você já tem para a semana inteira. Esses itens saem do orçamento e continuam nas receitas.</p>'+join([...products,...['Manteiga','Alho','Cebola','Pimenta-do-reino','Páprica','Orégano','Cominho','Cheiro-verde'].map(t=>[t])],([t],k)=>q&&!q[k]&&k<13?'':(k===13?'<h3>Extras da despensa</h3><small>Para lembrar o que você tem. Não entram no custo das receitas atuais.</small>':'')+'<label class="line">'+(k<=13?food(k):icon('leaf'))+'<b>'+t+'</b>'+(q&&q[k]?quantity(k,q[k]):'')+'<input type="checkbox" data-stock="'+k+'" '+(stockDraft.includes(k)?'checked':'')+'></label>'),foot:btn('applyStock','Salvar despensa')}
 }
 if(p==='history')return {title:'Histórico de buscas',body:'<p>Toque para rever e reutilizar um plano.</p>'+join(meta.history,(x,i)=>btn('reuse:'+i,icon('shopping-cart')+'<b>'+new Date(x.date).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})+'<small>'+x.s.people+' pessoa(s) · '+x.plan.length+' refeições</small></b>'+icon('chevron-right'),'row'))}
 if(p==='recent'){
 const [name,time,items,method]=meals[detail]
 return {title:'Receita recente',back:'start',body:'<div class="dish">'+plate(detail)+'<div><h2>'+name+'</h2>'+time+' min · 1 porção</div></div><h3>Modo de preparo</h3>'+method+' Tempere com o azeite e o sal.<h3>Ingredientes</h3>'+join(Object.entries(items),([k,v])=>ingredient(k,v))+'<small>Receita do histórico. Confira suas restrições atuais.</small>'}
 }
 if(p==='support')return {title:'Seu plano',body:'<div class="note">'+icon('gift')+' Plano gratuito · '+Math.max(0,3-count)+' de 3 buscas restantes</div><h3>Assinatura mensal</h3>'+btn('preview',icon('crown')+'<b>CompraCerta · R$ 9,99/mês<small>Ver prévia do checkout</small></b>'+icon('chevron-right'),'row')+'<p>O beta segue disponível mesmo após as três buscas. Nenhuma cobrança será feita.</p>'}
}
function extraClick(a,n,b){
 if(a==='stock'||a==='pantry'){stockDraft=[...s.pantry];render(a);return true}
 if(a==='applyStock'){
 s.pantry=stockDraft
 if(page==='stock'){
 checks=checks.filter(k=>!s.pantry.includes(+k))
 const entry=meta.history.find(x=>x.date===meta.active)
 if(entry)entry.s.pantry=[...s.pantry]
 save();render('list')
 }else render(3)
 return true
 }
 if(a==='record'||a==='undo'){
 if(a==='record'){
 const {rank,high}=totals(plan,s)
 if(!meta.purchases.some(x=>x.id===meta.active))meta.purchases.push({id:meta.active,date:Date.now(),value:high-rank.find(x=>x.i===detail).sum})
 }else meta.purchases=meta.purchases.filter(x=>x.id!==meta.active)
 save();render(a==='record'?'start':'store');return true
 }
 if(a==='reuse'){
 const x=structuredClone(meta.history[n])
 if(confirm('Abrir este plano no lugar do atual? A lista ficará desmarcada.')){
 s=x.s;plan=x.plan;meta.active=x.date;checks=[];save();render('plan')
 }
 return true
 }
 if(a==='recall'){detail=n;remember(n);render('recent');return true}
 if(a==='preview'){remind(true);return true}
 return false
}
const checkoutCakto=''
function remind(force=false){
 if(!force&&Date.now()<meta.later)return
 const d=document.createElement('dialog')
 d.setAttribute('aria-label','Prévia da assinatura mensal')
 d.innerHTML='<img src="p0-192.png" alt=""><h2>'+(force?'Assinatura mensal':'Seu teste é grátis')+'</h2><p>CompraCerta mensal</p><strong>R$ 9,99 <small>por mês</small></strong><div class="line"><b>Forma de pagamento</b> Pix</div><div class="line"><b>Após assinar</b> R$ 9,99</div><p>Hoje você paga R$ 0,00. Prévia sem cobrança ou renovação.</p><button class="primary">Mais tarde</button>'
 if(/^https:\/\/pay\.cakto\.com\.br\/[a-zA-Z0-9_-]+$/.test(checkoutCakto)){
 const later=d.querySelector('button')
 later.className='link'
 d.querySelector('.line').remove()
 d.querySelector('p:last-of-type').textContent='Confira as condições na Cakto. Este beta local não libera acesso automaticamente.'
 const link=document.createElement('a')
 link.href=checkoutCakto
 link.target='_blank'
 link.rel='noopener noreferrer'
 link.className='primary'
 link.textContent='Ver assinatura na Cakto'
 later.before(link)
 }
 document.body.append(d)
 d.querySelector('button').onclick=()=>d.close()
 d.onclose=()=>{meta.later=Date.now()+86400000;save();d.remove()}
 d.showModal()
}
