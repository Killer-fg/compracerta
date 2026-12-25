const days=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo']
const shops=[['Assaí','Centro','#174aab'],['Atacadão','Centro','#a34400'],['Carrefour','Jardim','#114987'],['Extra','Vila Nova','#bd1831'],['Assaí','Vila Nova','#174aab']]
const products=[
['Alface','un',380,420,399,459,410],
['Tomate','kg',780,725,799,840,760],
['Cenoura','kg',540,610,499,580,599],
['Brócolis','kg',1150,1230,1090,1280,1120],
['Batata','kg',550,495,610,585,595],
['Arroz','kg',620,590,699,730,610],
['Feijão cozido','kg',1390,1280,1450,1400,1490],
['Lentilha cozida','kg',1650,1790,1850,1590,1790],
['Frango','kg',1890,1990,2190,2290,1990],
['Ovo','un',95,89,100,115,105],
['Peixe','kg',3450,3490,3190,3650,3390],
['Azeite','ml',6,7,7,8,7],
['Sal','g',.3,.4,.5,.4,.3]]
const meals=[
['Arroz, feijão e frango com salada',30,{0:.2,1:.1,5:.08,6:.12,8:.15},'Cozinhe o arroz e aqueça o feijão. Grelhe o frango até cozinhar por completo. Sirva com alface e tomate lavados.'],
['Arroz com brócolis e feijão',25,{2:.08,3:.12,5:.09,6:.15},'Cozinhe o arroz com a cenoura em cubos. Acrescente os brócolis no final e sirva com o feijão quente.'],
['Omelete de tomate e cenoura',15,{1:.1,2:.08,9:2},'Refogue a cenoura ralada e o tomate. Junte os ovos batidos e cozinhe dos dois lados até firmar.'],
['Peixe com batata e brócolis',35,{3:.1,4:.22,10:.16},'Cozinhe os legumes em pedaços. Grelhe o filé até ficar cozido no centro e sirva com os legumes.'],
['Frango com batata e cenoura',30,{2:.1,4:.22,8:.15},'Doure o frango em cubos. Junte as raízes picadas e água. Tampe e cozinhe até o frango ficar totalmente cozido.'],
['Salada de lentilha e tomate',10,{0:.25,1:.12,7:.2},'Lave as folhas e corte o tomate. Junte a lentilha cozida, tempere e misture.'],
['Feijão com legumes salteados',15,{2:.1,3:.1,6:.2},'Rale a cenoura, pique os brócolis e refogue. Misture com o feijão já cozido e aqueça.'],
['Batata com lentilha e brócolis',25,{3:.12,4:.2,7:.16},'Cozinhe a batata em cubos e os brócolis no vapor. Misture com a lentilha aquecida.']]
meals.push(
['Frango com arroz e brócolis',30,{3:.13,5:.09,8:.16},'Cozinhe o arroz com água e uma pitada do sal da receita. Corte o frango em tiras e tempere com sal e metade do azeite. Grelhe até dourar e cozinhar por dentro. Cozinhe os brócolis no vapor e misture com o azeite restante. Sirva tudo quente.'],
['Peixe com arroz e tomate',30,{1:.12,5:.09,10:.17},'Cozinhe o arroz em água com uma pitada de sal. Tempere o peixe com o restante do sal e metade do azeite. Grelhe dos dois lados até o centro ficar cozido. Pique o tomate, misture com o azeite restante e sirva com arroz e peixe.'],
['Omelete de batata e brócolis',25,{3:.1,4:.15,9:2},'Cozinhe a batata em cubos até ficar macia e escorra. Aqueça os brócolis no vapor. Bata os ovos com o sal da receita. Aqueça o azeite em frigideira e junte os legumes e os ovos. Tampe e cozinhe até firmar completamente.'],
['Arroz com lentilha e cenoura',25,{2:.1,5:.09,7:.17},'Lave e cozinhe o arroz com água e uma pitada de sal. Refogue a cenoura ralada no azeite. Aqueça a lentilha já cozida. Misture arroz, cenoura e lentilha. Acerte o sal medido antes de servir.'],
['Salada morna de batata e feijão',25,{0:.2,1:.1,4:.18,6:.16},'Cozinhe a batata em cubos e escorra. Aqueça o feijão já cozido. Lave alface e tomate e pique o tomate. Junte batata e feijão, tempere com azeite e sal medidos. Sirva com as folhas.'],
['Frango com tomate e batata',30,{1:.12,4:.2,8:.16},'Tempere o frango com sal e parte do azeite. Grelhe até dourar e cozinhar por completo. Cozinhe as batatas em cubos. Refogue o tomate no azeite restante. Junte tudo e sirva quente.'],
['Bowl de arroz com ovo e legumes',20,{1:.1,2:.09,5:.09,9:2},'Cozinhe o arroz em água com pouco sal. Refogue cenoura ralada e tomate no azeite. Cozinhe os ovos até a gema e a clara ficarem firmes. Monte uma tigela com arroz, legumes e ovos.'],
['Lentilha com brócolis e tomate',15,{1:.1,3:.12,7:.18},'Cozinhe os brócolis no vapor. Aqueça a lentilha já cozida. Pique o tomate e refogue rapidamente no azeite. Misture tudo e tempere com o sal da receita.']
)
meals.forEach(m=>Object.assign(m[2],{11:5,12:1}))
function totals(ids,s,full=false){
 const q={}
 for(const id of ids)for(const [k,v] of Object.entries(meals[id][2]))q[k]=(q[k]||0)+v*s.people
 for(const k in q)q[k]=products[k][1]==='un'?Math.ceil(q[k]):+q[k].toFixed(3)
 if(!full)for(const k of s.pantry||[])delete q[k]
 const rank=s.stores.map(i=>{
 const cost=Object.fromEntries(Object.keys(q).map(k=>[k,Math.round(products[k][2+i]*q[k])]))
 return {i,cost,sum:Object.values(cost).reduce((a,b)=>a+b,0)}
 }).sort((a,b)=>a.sum-b.sum)
 return {q,rank,best:rank[0],high:rank.at(-1).sum}
}
function generate(s){
 const allowed=meals.map((m,i)=>i).filter(i=>{
 const [,time,q]=meals[i]
 if(s.diet===3 && !(8 in q || 10 in q))return false
 return time<=s.time&&!Object.keys(q).some(k=>s.avoid.includes(+k)||([1,2].includes(s.diet)&&[8,10].includes(+k))||(s.diet===2&&+k===9))
 })
 if(!allowed.length)return []
 const price=ids=>totals(ids,s).best.sum
 let result=s.days.map((d,i)=>allowed[i%allowed.length])
 for(let i=0;i<result.length && price(result)>s.budget*100;i++){
 let cheapest=result,low=price(result)
 result.forEach((_,j)=>allowed.forEach(id=>{
 const alt=result.with(j,id),cost=price(alt)
 if(cost<low){low=cost;cheapest=alt}
 }))
 if(cheapest===result)break
 result=cheapest
 }
 return result
}
