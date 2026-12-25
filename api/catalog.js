const sites=['www.prezunic.com.br','www.savegnago.com.br','www.supernosso.com','www.supermuffato.com.br']
module.exports=async(req,res)=>{
 const {store,q}=req.query
 if(typeof store!=='string'||!/^[0-3]$/.test(store)||typeof q!=='string'||!/^([\p{L}\d][\p{L}\d -]{1,39})$/u.test(q))return res.status(400).end()
 const base='https://'+sites[store]
 try{
 const response=await fetch(base+'/api/catalog_system/pub/products/search/'+encodeURIComponent(q)+'?_from=0&_to=9',{signal:AbortSignal.timeout(9000)})
 if(!response.ok)throw Error()
 const items=[]
 for(const p of await response.json()){
 for(const sku of p.items||[]){
 const offer=sku.sellers?.map(s=>s.commertialOffer).find(o=>o?.Price>0&&o.AvailableQuantity>0)
 if(!offer||!p.linkText)continue
 items.push({name:sku.nameComplete||p.productName,price:Math.round(offer.Price*100),link:base+'/'+encodeURIComponent(p.linkText)+'/p'})
 break
 }
 }
 res.setHeader('Cache-Control','public,s-maxage=900')
 const starts=x=>Number(x.name.toLowerCase().startsWith(q.toLowerCase()))
 res.json(items.sort((a,b)=>starts(b)-starts(a)).slice(0,5))
 }catch{res.status(503).json({error:'Catálogo indisponível'})}
}
