const app=document.querySelector('main'),$=id=>document.getElementById(id)
let profiles={},user='',s,page,loc='',detail=0,checks=[],plan=[],count=0
try{profiles=JSON.parse(localStorage.ccProfiles||'{}')}catch{}
const icon=n=>'<i data-lucide="'+n+'"></i>', money=n=>(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const join=(a,f)=>a.map(f).join(''), btn=(a,t,c='primary')=>'<button class="'+c+'" data-do="'+a+'">'+t+'</button>'
const line=(i,t,v='')=>'<div class="line">'+icon(i)+'<b>'+t+'</b>'+v+'</div>'
const labels=['Onívoro','Vegetariano','Vegano','Com carne'], keys=['house','calendar-days','shopping-basket','store','user']
const diets=['Inclui pratos com e sem carne.','Sem carne nem peixe. Pode incluir ovos.','Só ingredientes vegetais.','Frango ou peixe em todos os pratos, com acompanhamentos.']
function plate(id){
 if(id<6)return '<img src="p'+(id+2)+'-320.png" alt="'+meals[id][0]+'">'
 return food(id+8)
}
const choice=(k,i,name,on)=>'<button data-do="'+k+':'+i+'" aria-pressed="'+on+'">'+name+'</button>'
const brand=i=>'<img class="market" alt="" src="loja'+(i%4)+'.svg">'
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const field=(label,id,attrs)=>'<label class="label" for="'+id+'">'+label+'</label><input id="'+id+'" '+attrs+'>'
const quantity=(k,v)=>v<1&&products[k][1]==='kg'?Math.round(v*1000)+' g':v.toLocaleString('pt-BR')+' '+products[k][1]
const demo='<small class="center">Lojas, marcas e preços de demonstração</small>'
const steps=['','Permita sua localização','Selecione os mercados próximos','Defina seu plano','Suas preferências','Resumo do seu plano']
function reset(){
 meta=fresh();s={pantry:[],budget:150,stores:[0,1,2],people:2,time:45,days:[0,1,2,3,4],avoid:[],flags:[],diet:0,radius:10}
 checks=[];plan=[];count=0;loc=''
}
function save(){
 if(user){profiles[user]={s,checks,plan,count,meta};try{localStorage.ccProfiles=JSON.stringify(profiles)}catch{error('Não foi possível salvar neste navegador.')}}
}
const error=t=>{if($('error'))$('error').textContent=t}
function render(p){
 const prev=page
 page=p;app.dataset.page=p
 app.className=p==='home'?'welcome':p==='support'?'dark':''
 if(p==='home'){
 app.innerHTML=`<div class="brand"><img src="p0-512.png" alt=""><h1>Compra<span>Certa</span></h1><p>Planeje suas refeições,<br>economize de verdade!</p></div><div class="entry">
 <svg class="waves" viewBox="0 0 390 110" preserveAspectRatio="none" aria-hidden="true"><path fill="#ffda30" d="M0 94 C87 -4 166 120 390 5 V110H0Z"/><path fill="#008934" d="M0 104 C110 2 178 145 390 0 V110H0Z"/></svg>
 ${btn('login','Entrar')+btn('create','Criar conta','alt')+btn('guest','Continuar sem conta','alt')}${btn('install',icon('download')+' Adicionar ao telefone','install')}</div>`
 return
 }
 let back='home',title='',body='',foot='',nav='',top=''
 if(typeof p==='number'){
 back=p>1?p-1:'home';title=steps[p];top='<div>'+p+' de 5<progress value="'+p+'" max="5"></progress></div>'
 foot=btn('next',p===5?'Confirmar':'Continuar')
 }
 if(p==='login'||p==='create'){
 title=p==='login'?'Entrar':'Criar conta'
 body='<p>Perfil local do beta. Sem senha ou sincronização. Quem usa este navegador pode abrir seus planos.</p>'
 if(p==='create')body+='<div class="note">Plano gratuito · 3 buscas disponíveis</div>'+field('Apelido','name','maxlength="25" autocomplete="off"')+field('E-mail','signupEmail','type="email" maxlength="254" autocomplete="email" placeholder="voce@exemplo.com"')+'<p><small>Suas preferências e restrições ficam salvas neste aparelho. Para usar sem salvar, continue sem conta.</small></p>'+btn('register','Criar perfil local')
 else body+=join(Object.keys(profiles),(n,i)=>profiles[n]?.meta?.googleSub?'':btn('open:'+i,icon('user')+esc(n),'row'))+btn('create','Criar perfil local','alt')
 foot=btn('guest','Continuar sem conta','alt')
 }
 if(p===1){
 body='<div class="place"><img class="pin" src="p1-320.png" alt=""><h2>Permita sua<br>localização</h2><p>Encontre supermercados próximos.</p>'+btn('gps',icon('navigation')+'Permitir localização')+'<div class="divider">ou</div>'+btn('manual',icon('map-pin')+'Digitar endereço','alt')+'<p><small>Ao permitir, você envia a posição aproximada à Vercel e ao OpenStreetMap (Overpass). Ou busque pela cidade.</small></p></div>'
 title='';if(plan.length){back='compare';body=body.split('<div class="divider">')[0]+'<small>Posição aproximada enviada à Vercel e ao OpenStreetMap.</small></div>';foot=btn('compare','Voltar à comparação')}else foot=btn('skip','Usar região de demonstração','alt')
 }
 if(p==='manual'){
 title='Onde você compra?';back=1;body=field('Bairro e cidade ou CEP','address','placeholder="Digite sua região" maxlength="80"')+'<p>Digite bairro, cidade e estado, sem número. Consulta via Photon e OpenStreetMap no site publicado.</p>';foot=btn('address','Ver mercados')
 }
 if(p===2){
 body='<p>'+esc(loc)+'</p>'+demo+'<label class="label">Raio de busca <select id="radius">'+join([3,5,10,15],r=>'<option value="'+r+'" '+(r===s.radius?'selected':'')+'>'+r+' km</option>')+'</select></label>'+join(shops,([name,area],i)=>dist[i]<=s.radius?'<label class="row">'+brand(i)+'<b>'+name+'<small>'+area+' · '+dist[i].toLocaleString('pt-BR')+' km</small></b><input type="checkbox" data-store="'+i+'" '+(s.stores.includes(i)?'checked':'')+'></label>':'')
 }
 if(p===3){
 body=field(icon('wallet')+' Orçamento da semana (R$)','budget','inputmode="decimal" value="'+esc(s.budget)+'"')+'<h3>'+icon('users')+' Número de pessoas</h3><div class="spread field" style="display:flex;padding:3px 14px">'+btn('minus','−','')+'<b>'+s.people+'</b>'+btn('plus','+','')+'</div><h3>'+icon('calendar-days')+' Dias da semana</h3><div class="choices days">'+join(days,(d,i)=>choice('days',i,d.slice(0,3),s.days.includes(i)))+'</div><label class="label">'+icon('clock')+' Tempo de preparo<select id="time">'+join([15,30,45],t=>'<option value="'+t+'" '+(s.time===t?'selected':'')+'>'+(t===45?'Qualquer tempo':'Até '+t+' min')+'</option>')+'</select></label><small>Uma refeição principal por dia selecionado.</small>'
 }
 if(p===3)body+=btn('pantry',icon('refrigerator')+' Já tenho em casa ('+s.pantry.length+')','row')
 if(p===4){
 body='<p>Conte pra gente o que você gosta!</p><h3>Preferências alimentares</h3><div class="choices">'+join(labels,(t,i)=>choice('diet',i,t,s.diet===i))+'</div><small id="dietHint">'+diets[s.diet]+'</small><h3>Alergias e restrições</h3><div class="choices">'+join(flags,(t,i)=>choice('flags',i,t,s.flags.includes(i)))+join([9,10],i=>choice('avoid',i,products[i][0],s.avoid.includes(i)))+'</div><details><summary class="label">Outros ingredientes a evitar</summary><div class="choices">'+join(products,([t],i)=>[9,10].includes(i)?'':choice('avoid',i,t,s.avoid.includes(i)))+'</div></details><div class="note">O cardápio base já exclui leite, glúten, amendoim e porco. Confira rótulos e risco de contaminação cruzada. O beta não garante segurança alimentar.</div>'
 }
 if(p===5){
 body=line('users',s.people+(s.people===1?' pessoa':' pessoas'))+line('calendar-days',s.days.map(i=>days[i].slice(0,3)).join(', '))+line('clock',s.time===45?'Qualquer tempo':'Até '+s.time+' min')+line('wallet',money(s.budget*100)+' na semana')+line('utensils',labels[s.diet])+line('store',s.stores.length+(s.stores.length===1?' mercado selecionado':' mercados selecionados'))+(s.flags.length+s.avoid.length?line('shield-check',[...s.flags.map(i=>flags[i]),...s.avoid.map(i=>products[i][0])].join(', ')):'')+'<div class="note">'+icon('circle-check')+'<h2>Tudo certo!</h2>Vamos montar seu plano de refeições.</div>'
 }
 if(['start','plan','list','compare','recipe','store','support','profile','history','recent'].includes(p)){
 const {q,rank,best,high}=totals(plan,s)
 const summary='<div class="total '+(best.sum>s.budget*100?'warn':'')+'">Semana · '+shops[best.i][0]+' · '+shops[best.i][1]+'<strong>'+money(best.sum)+'</strong>'+(best.sum>s.budget*100?'Acima do orçamento em ':'Sobra no orçamento de ')+money(Math.abs(Math.round(s.budget*100)-best.sum))+'</div>'
 const tabs=['start','plan','list','compare','profile']
 nav='<nav>'+join(['Início','Plano','Lista','Mercados','Perfil'],(t,i)=>btn(tabs[i],icon(keys[i])+t,tabs[i]===p?'green':''))+'</nav>'
 back='start'
 if(p==='start'){
 title='';back='home'
 body=dashboard(best,high,q)
 }
 if(p==='plan'){
 title='Seu plano semanal'
 body=demo+summary+join(plan,(id,i)=>btn('recipe:'+i,plate(id)+'<b>'+days[s.days[i]]+'<small>'+meals[id][0]+'</small></b>'+icon('chevron-right'),'row'))
 foot=btn('list','Ver lista de compras')
 }
 if(p==='recipe'){
 back='plan';const id=plan[detail],[name,time]=meals[id],one=totals([id],s,true)
 title=days[s.days[detail]]
 const steps=meals[id][3].split(/(?<=\.) /)
 body='<div class="dish">'+plate(id)+'<div><h2>'+name+'</h2><small>'+time+' min · '+s.people+(s.people===1?' porção':' porções')+'</small></div></div><h3>Modo de preparo</h3><ol>'+join(steps,t=>'<li>'+t+'</li>')+'</ol><small>Azeite e sal já estão nas quantidades da lista.</small><h3>Ingredientes deste prato</h3>'+join(Object.entries(one.q),([k,v])=>ingredient(k,v))
 foot=btn('list','Ver lista da semana')
 }
 if(p==='list'){
 title='Compras da semana';back='plan'
 body=demo+btn('stock','Já tenho em casa ('+s.pantry.length+')','link')+(Object.keys(q).length?'':'<p>Você já tem tudo para esta semana.</p>')+'<progress value="'+checks.length+'" max="'+(Object.keys(q).length||1)+'"></progress><small id="done">'+checks.length+(checks.length===1?' item comprado':' itens comprados')+'</small>'+join(['Hortifrúti','Básicos','Proteínas','Temperos'],(t,i)=>{
 const items=Object.keys(q).filter(k=>(k<5?0:k<8?1:k<11?2:3)===i)
 return items.length?'<h3>'+t+'</h3>'+join(items,k=>'<label class="line"><input type="checkbox" data-item="'+k+'" '+(checks.includes(k)?'checked':'')+'>'+food(k)+'<b class="'+(checks.includes(k)?'done':'')+'">'+product(k)+'</b>'+quantity(k,q[k])+'</label>'):''
 })+summary
 foot=btn('compare','Comparar a semana')
 }
 if(p==='compare'){
 title='Comparação de mercados';back='list'
 body='<p><b>Semana inteira · '+plan.length*s.people+(plan.length*s.people===1?' porção':' porções')+'</b></p>'+demo+(nearby.length?btn('near','Mercados reais próximos','link'):btn('locate','Buscar mercados reais','link'))+'<p class="green">'+(rank.length>1?'Economia de até '+money(high-best.sum)+' em relação à loja mais cara':'Selecione outra loja para comparar')+'</p>'+join(rank,({i,sum},j)=>btn('store:'+i,brand(i)+'<b>'+shops[i][0]+'<small>'+shops[i][1]+'</small></b><div>'+(j===0?'<span class="badge">Recomendado</span><br>':'')+money(sum)+'<small>'+((high>sum)?'Poupe '+money(high-sum):'Lista completa')+'</small></div>'+icon('chevron-right'),'row '+(!j?'best':'')))+'<small>Estimativa proporcional às quantidades. Não inclui embalagens inteiras ou deslocamento.</small>'+btn('edit','Alterar mercados','link')
 foot=btn('store:'+best.i,'Ver detalhes')
 }
 if(p==='store'){
 back='compare';title='Lista no '+shops[detail][0]
 const row=rank.find(r=>r.i===detail)
 body='<p>'+shops[detail][1]+'</p>'+demo+join(Object.keys(q),k=>'<div class="line">'+food(k)+'<b>'+product(k)+'<small>'+quantity(k,q[k])+' · '+money(products[k][2+detail]*(k>=11?1000:1))+'/'+(k===11?'L':k===12?'kg':products[k][1])+'</small></b>'+money(row.cost[k])+'</div>')+'<div class="total">Total semanal estimado<strong>'+money(row.sum)+'</strong></div>'
 foot=recordButton()+btn('compare','Voltar à comparação','link')
 }
 }
 const view=winterView(p)||extraView(p)||profileView(p)
 if(view)({title='',body='',foot='',back='profile'}=view)
 if(['near','compare','localInfo'].includes(p))body=btn('catalog','Consultar redes brasileiras','alt')+body
 app.innerHTML='<header>'+btn(String(back),icon('arrow-left'),'back')+top+'</header><section>'+(title?'<h2>'+title+'</h2>':'')+body+'</section><footer><div id="error" role="alert"></div>'+foot+'</footer>'+nav
 app.querySelector('.back').ariaLabel='Voltar'
 lucide.createIcons()
 motion(prev,p)
 if(p==='login'||p==='create')googleSignIn()
}
const dist=[1.2,2.3,3.6,4.9,7.8],flags=['Lactose','Glúten','Amendoim','Doença celíaca','Sem porco']
function toggle(a,i){a.includes(i)?a.splice(a.indexOf(i),1):a.push(i);a.sort((a,b)=>a-b)}

app.onchange=e=>{
 const t=e.target
 if(t.id==='radius'){s.radius=+t.value;s.stores=s.stores.filter(i=>dist[i]<=s.radius);render(2)}
 if(t.dataset.store)toggle(s.stores,+t.dataset.store)
 if(t.dataset.stock)toggle(stockDraft,+t.dataset.stock)
 if(t.dataset.item){
 toggle(checks,t.dataset.item);t.parentElement.querySelector('b').classList.toggle('done',t.checked)
 $('done').textContent=checks.length+(checks.length===1?' item comprado':' itens comprados')+'';app.querySelector('progress').value=checks.length;save()
 }
}
app.onclick=e=>{
 const button=e.target.closest('button')
 if(!button)return
 let [a,n]=button.dataset.do.split(':');n=+n
 if(page===3){s.budget=$('budget').value.replace(',','.');s.time=+$('time').value}
 if(winterClick(a,n)||extraClick(a,n,button)||profileClick(a,n,button))return
 if(a==='register'){
 const name=$('name').value.trim()
 if(!name||name in profiles)return error('Escolha um apelido novo.')
 if(!$('signupEmail').reportValidity())return
 reset();user=name;meta.email=$('signupEmail').value.trim();save();return render(1)
 }
 if(a==='open'){
 if(profiles[Object.keys(profiles)[n]]?.meta?.googleSub)return error('Use Continuar com Google.')
 user=Object.keys(profiles)[n];({s,plan,checks,count,meta=fresh()}=structuredClone(profiles[user]));loc='Região de demonstração';s.pantry??=[];if(plan.length&&!meta.active)archivePlan();loc=meta.addresses[meta.selected]||loc;render(plan.length?'start':1);if(plan.length)remind();return
 }
 if(a==='remove'){if(!confirm('Excluir este perfil e seu plano deste aparelho?'))return;delete profiles[user];localStorage.ccProfiles=JSON.stringify(profiles);a='home'}
 if(a==='home'||a==='guest'){nearby=[];user='';reset();return render(a==='home'?'home':1)}
 if(a==='gps'){
 if(!window.isSecureContext)return error('Localização exige HTTPS. Abra o endereço publicado na Vercel.')
 if(!navigator.geolocation)return error('Este navegador não oferece localização. Digite sua cidade.')
 button.disabled=true;button.textContent='Localizando…'
 return navigator.geolocation.getCurrentPosition(({coords})=>{
 if(!button.isConnected)return
 loc='Sua localização';findMarkets(coords,button)
 },err=>{
 if(!button.isConnected)return
 button.disabled=false;button.textContent='Tentar localização novamente'
 error('GPS '+err.code+' · '+(err.code===1?'Permissão bloqueada. Libere Localização nas permissões deste site e do dispositivo.':err.code===3?'Tempo esgotado. Tente novamente ou digite sua cidade.':'Posição indisponível. Ative o serviço de localização do dispositivo.'))
 },{timeout:20000,maximumAge:300000,enableHighAccuracy:false})
 }
 if(a==='address'&&location.protocol!=='file:'){
 const q=$('address').value.trim()
 if(q.length<3)return error('Digite uma cidade e estado.')
 button.disabled=true;button.textContent='Buscando região…'
 fetch('https://photon.komoot.io/api/?limit=5&q='+encodeURIComponent(q+', Brasil'),{signal:AbortSignal.timeout(12000),referrerPolicy:'no-referrer'}).then(r=>r.json()).then(data=>{
 const place=data.features.find(x=>x.properties.countrycode==='BR')
 if(!place)throw Error()
 if(!button.isConnected)return
 const [longitude,latitude]=place.geometry.coordinates
 loc=[place.properties.name,place.properties.city,place.properties.state].filter(Boolean).join(' · ')
 findMarkets({latitude,longitude},button)
 }).catch(()=>{if(button.isConnected){button.disabled=false;button.textContent='Tentar novamente';error('Região não encontrada. Tente cidade e estado.')}})
 return
 }
 if(a==='skip'||a==='address'){
 loc=a==='skip'?'Região de demonstração':$('address').value.trim()
 if(!loc)return error('Informe sua região.')
 return render(2)
 }
 if(a==='edit'){if(meta.pref)Object.assign(s,structuredClone(meta.pref));return render(2)}
 if(a==='next'){
 if(page===2&&!s.stores.length)return error('Selecione ao menos uma loja.')
 if(page===3){
 if(!/^\d{1,7}(\.\d{1,2})?$/.test(s.budget)||+s.budget<=0)return error('Informe um valor positivo em reais.')
 if(!s.days.length)return error('Escolha pelo menos um dia.')
 s.budget=+s.budget
 }
 if(page===5){
 const ids=generate(s)
 if(!ids.length)return error('Não há receita compatível. Confira o tempo e as preferências.')
 plan=ids;checks=[];count++;meta.pref=structuredClone({diet:s.diet,flags:s.flags,avoid:s.avoid});archivePlan();save();render('plan');if(count===1)remind();return
 }
 return render(page+1)
 }
 if(['flags','days','avoid','diet','plus','minus'].includes(a)){
 error('')
 if(a==='diet'){
 s.diet=n
 button.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===button))
 $('dietHint').textContent=diets[n]
 }else if(a==='plus'||a==='minus'){
 s.people=Math.min(20,Math.max(1,s.people+(a==='plus'?1:-1)))
 button.parentElement.querySelector('b').textContent=s.people
 }else{
 toggle(s[a],n)
 button.setAttribute('aria-pressed',s[a].includes(n))
 }
 return
 }
 if(a==='recipe')remember(plan[n]);if(a==='store'||a==='recipe')detail=n
 render(Number(a)||a)
}
reset();render('home');mobileHint()
if(location.protocol!=='file:'&&'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})

