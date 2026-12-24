module.exports=async(req,res)=>{
 const {type,id}=req.query
 if(!['node','way','relation'].includes(type)||!/^\d{1,14}$/.test(String(id)))return res.status(400).end()
 const get=path=>fetch('https://prices.openfoodfacts.org/api/v1/'+path,{signal:AbortSignal.timeout(8000),headers:{'User-Agent':'CompraCertaBeta/1.0'}})
 try{
 const loc=await get('locations/osm/'+type.toUpperCase()+'/'+id)
 if(loc.status===404)return res.json([])
 if(!loc.ok)throw Error()
 const shop=await loc.json()
 if(String(shop.osm_id)!==id||shop.osm_type!==type.toUpperCase())throw Error()
 const r=await get('prices?currency=BRL&size=50&order_by=-date&location_id='+shop.id)
 if(!r.ok)throw Error()
 const rows=(await r.json()).items.filter(x=>x.location_id===shop.id&&x.currency==='BRL'&&x.product?.product_name&&x.price>0)
 res.setHeader('Cache-Control','public,s-maxage=1800')
 res.json(rows.map(x=>({name:[x.product.product_name,x.product.brands,x.product.quantity].filter(Boolean).join(' · '),date:x.date,price:Math.round(x.price*100)})))
 }catch{res.status(503).json({error:'Preços indisponíveis'})}
}
