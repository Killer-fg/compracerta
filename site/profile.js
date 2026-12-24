const ccAccount=(()=>{
 const notices=['Ofertas e promoções','Alertas de preço','Novidades do app','Dicas e receitas']
 const row=(a,i,t)=>btn(a,icon(i)+'<b>'+t+'</b>'+icon('chevron-right'),'row')
 const logo='<img src="p0-192.png" alt=""><strong>Compra<span class="green">Certa</span></strong>'
 const avatar=()=>'<span class="pf-avatar">'+(meta.photo?.startsWith('data:image/jpeg;base64,')?'<img alt="" src="'+esc(meta.photo)+'">':icon('user-round'))+'</span>'
 const current=()=>meta.pref||s
 let places,selected,editing
 function addressRows(){
  return join(places,(t,i)=>'<div class="pf-address '+(selected===i?'pf-active':'')+'">'+
   btn('pfSelect:'+i,icon('house')+'<b>'+esc(t)+'</b>'+icon(selected===i?'circle-check':'circle'),'pf-location')+
   '<div>'+btn('pfChange:'+i,'Editar','link')+btn('pfTrash:'+i,'Excluir','link')+'</div></div>')+
   btn('pfAdd',icon('plus')+'Adicionar endereço','alt pf-add')
 }
 function view(p){
  let title='',body='',foot='',back='profile'
  switch(p){
   case 'profile':{
    back='start'
    const left=Math.max(0,3-count)
    body='<div class="pf-brand">'+logo+'</div><div class="pf-card">'+
     '<button class="pf-face" data-do="pfEdit" aria-label="Editar perfil">'+avatar()+'<span>'+icon('pencil')+'</span></button>'+
     '<h2>'+esc(user||'Visitante')+'</h2><small>'+(user?'Perfil local do CompraCerta':'Dados apenas nesta sessão')+'</small>'+
     btn('support',icon('crown')+'Plano gratuito<small>'+left+(left===1?' busca restante':' buscas restantes')+'</small>','pf-plan')+'</div>'+
     row('pfEdit','user-round',user?'Meu perfil':'Criar perfil local')+row('pfPrefs','sliders-horizontal','Preferências')+
     row('pfPlaces','map-pin','Meus endereços')+row('history','history','Histórico de buscas')+
     row('support','crown','Planos e assinatura')+row('pfAlerts','bell','Notificações')+row('pfAbout','info','Sobre o CompraCerta')
    break
   }
   case 'pfEdit':
   case 'pfPrefs':{
    const edit=p==='pfEdit',pref=current()
    title=edit?(user?'Editar perfil':'Criar perfil local'):'Preferências'
    body=edit?'<div class="center"><div id="pfPhoto">'+avatar()+'</div>'+btn('pfPick',icon('camera')+'Alterar foto','pf-pick')+
     '<input id="pfFile" type="file" accept="image/png,image/jpeg,image/webp" hidden></div>'+
     field('Nome de usuário','pfName','maxlength="25" required value="'+esc(user)+'"')+
     field('E-mail (opcional)','pfEmail','type="email" maxlength="254" value="'+esc(meta.email||'')+'"')+
     '<small>Perfil salvo neste navegador, sem senha.</small>':'<p>Deixe o CompraCerta do seu jeito!</p>'
    body+='<h3>'+(edit?'Preferências rápidas':'Preferências alimentares')+'</h3><div class="choices">'+
     join(labels,(t,i)=>choice('pfDiet',i,t,i===pref.diet))+'</div><small id="pfHint">'+diets[pref.diet]+'</small>'
    if(!edit)body+='<h3>Alergias e restrições</h3><div class="choices">'+join(flags,(t,i)=>choice('pfFlag',i,t,pref.flags.includes(i)))+
     '</div><h3>Ingredientes a evitar</h3><div class="choices">'+join(products,([t],i)=>choice('pfAvoid',i,t,pref.avoid.includes(i)))+'</div>'
    body+='<small>As escolhas valem para o próximo plano.</small>'
    foot=btn(edit?'pfUpdate':'pfApply',edit?'Salvar alterações':'Salvar preferências')
    break
   }
   case 'pfPlaces':
    places=[...(meta.addresses||[])];selected=places[meta.selected]?meta.selected:0
    title='Meus endereços'
    body='<p>Escolha a região para simular sua próxima busca.</p><div id="pfRows">'+addressRows()+'</div>'+
     '<div id="pfForm" hidden>'+field('Endereço ou região','pfAddress','maxlength="120"')+btn('pfAccept','Usar endereço','alt')+btn('pfCancel','Cancelar','link')+'</div>'
    foot=btn('pfStore','Salvar endereços')
    break
   case 'pfAlerts':
    title='Notificações'
    body='<p>Escolha o que deseja receber.</p>'+join(notices,(t,i)=>'<label class="row">'+icon(['bell','shopping-cart','star','mail'][i])+'<b>'+t+'</b><input type="checkbox" role="switch" '+(meta.notifications?.[i]?'checked':'')+'></label>')+
     '<div class="pf-info">'+icon('info')+'O beta guarda suas escolhas. O envio de notificações ainda está desativado.</div>'
    foot=btn('pfNotify','Salvar preferências')
    break
   case 'pfAbout':
    title='Sobre o CompraCerta'
    body='<div class="pf-brand pf-big">'+logo+'</div><p>Sua compra mais inteligente!</p><p>Versão beta · Local</p>'+
     row('pfTerms','file-text','Termos de uso')+row('pfPrivacy','shield-check','Privacidade')+
     btn('pfDelete',user?'Excluir meu perfil local':'Encerrar sessão de visitante','row pf-danger')
    break
   case 'pfPrivacy':
   case 'pfTerms':
    back='pfAbout';title=p==='pfPrivacy'?'Privacidade':'Termos de uso'
    body=p==='pfPrivacy'?'<p>O perfil, a foto, os endereços, as preferências e os planos ficam neste navegador. Quem usa este aparelho pode acessar esses dados.</p><p>Para apagá-los, volte à tela Sobre e exclua o perfil local. Como visitante, os dados duram apenas nesta sessão.</p>':
     '<p>Este beta simula lojas, preços e economia. Não realiza compras ou cobranças.</p><p>Confira ingredientes e rótulos antes de cozinhar. As sugestões não garantem ausência de alérgenos.</p>'
    break
   default:return null
  }
  return {title,body:'<div class="pf">'+body+'</div>',foot,back}
 }
 // save() reports storage errors through the shared alert instead of throwing.
 function commit(change,name=user){
  const old=user,prior=meta,records={...profiles}
  error('')
  try{
   if(old&&old!==name)delete profiles[old]
   user=name;meta={...meta,...change};save()
   if(!$('error')?.textContent)return true
  }catch{error('Não foi possível salvar neste navegador.')}
  profiles=records;user=old;meta=prior
  return false
 }
 async function photo(file,target,submit){
  if(!file)return
  if(file.size>5242880||!/^image\/(png|jpeg|webp)$/.test(file.type))return error('Escolha uma foto JPG, PNG ou WebP de até 5 MB.')
  const pick=app.querySelector('[data-do="pfPick"]')
  submit.disabled=pick.disabled=true
  try{
   const image=await createImageBitmap(file),canvas=document.createElement('canvas')
   canvas.width=canvas.height=160
   const {width:w,height:h}=image,d=Math.min(w,h)
   canvas.getContext('2d').drawImage(image,(w-d)/2,(h-d)/2,d,d,0,0,160,160)
   image.close()
   if(target.isConnected){
    target.innerHTML='<span class="pf-avatar"><img alt="Foto escolhida" src="'+canvas.toDataURL('image/jpeg',.82)+'"></span>'
    error('')
   }
  }catch{if(target.isConnected)error('Não foi possível abrir esta foto.')}
  finally{submit.disabled=pick.disabled=false}
 }
 function click(a,n,b){
  const refresh=()=>{
   $('pfRows').innerHTML=addressRows();$('pfRows').hidden=false;$('pfForm').hidden=true
   app.querySelector('[data-do="pfStore"]').disabled=false;lucide.createIcons();error('')
  }
  switch(a){
   case 'profile':case 'pfEdit':case 'pfPrefs':case 'pfPlaces':case 'pfAlerts':case 'pfAbout':case 'pfPrivacy':case 'pfTerms':
    render(a);break
   case 'pfPick':{
    const f=$('pfFile')
    f.onchange=()=>photo(f.files[0],$('pfPhoto'),app.querySelector('[data-do="pfUpdate"]'))
    f.click();break
   }
   case 'pfDiet':
    for(const el of b.parentElement.children)el.setAttribute('aria-pressed',el===b)
    $('pfHint').textContent=diets[n];break
   case 'pfAvoid':case 'pfFlag':
    b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');break
   case 'pfUpdate':case 'pfApply':{
    const edit=a==='pfUpdate',name=edit?$('pfName').value.trim():user,change={}
    if(edit){
     if(!name||(name!==user&&name in profiles)){error('Escolha um nome disponível.');break}
     if(!$('pfEmail').reportValidity())break
     change.email=$('pfEmail').value.trim()
     change.photo=$('pfPhoto').querySelector('img')?.src||''
    }
    const chosen=k=>Array.from(app.querySelectorAll('[data-do^="'+k+':"][aria-pressed="true"]'),e=>+e.dataset.do.split(':')[1])
    const old=current(),pref={diet:chosen('pfDiet')[0],flags:edit?[...old.flags]:chosen('pfFlag'),avoid:edit?[...old.avoid]:chosen('pfAvoid')}
    if(pref.diet!==old.diet||String(pref.flags)!==String(old.flags)||String(pref.avoid)!==String(old.avoid)){
     if(!generate({...s,...pref}).length){error('Nenhuma receita combina com essas escolhas e o tempo atual. Revise as preferências.');break}
     change.pref=pref
    }
    if(commit(change,name))render('profile')
    break
   }
   case 'pfNotify':
    if(commit({notifications:Array.from(app.querySelectorAll('.pf input'),el=>el.checked)}))render('profile')
    break
   case 'pfChange':case 'pfAdd':
    editing=a==='pfAdd'?places.length:n
    $('pfRows').hidden=true;$('pfForm').hidden=false;$('pfAddress').value=places[editing]||''
    app.querySelector('[data-do="pfStore"]').disabled=true;$('pfAddress').focus();break
   case 'pfAccept':{
    const t=$('pfAddress').value.trim()
    if(!t||places.some((v,i)=>i!==editing&&v===t)){error('Informe um endereço novo.');break}
    places[editing]=t;selected=editing;refresh();break
   }
   case 'pfCancel':refresh();break
   case 'pfTrash':
    places.splice(n,1);if(n===selected)selected=0;else if(n<selected)selected--
    refresh();break
   case 'pfSelect':selected=n;refresh();break
   case 'pfStore':
    if(commit({addresses:places,selected})){loc=places[selected]||'Região de demonstração';render('profile')}
    break
   case 'pfDelete':
    if(confirm(user?'Excluir permanentemente este perfil e seus planos deste navegador?':'Descartar os dados desta sessão?')){
     if(user){
      const remaining={...profiles};delete remaining[user]
      try{localStorage.ccProfiles=JSON.stringify(remaining)}catch{error('Não foi possível excluir o perfil.');break}
      profiles=remaining
     }
     places=[];user='';meta={};reset();render('home')
    }
    break
   default:return false
  }
  return true
 }
 return {view,click}
})()
function profileView(p){return ccAccount.view(p)}
function profileClick(a,n,button){return ccAccount.click(a,n,button)}
