module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='POST')return res.status(405).end()
 const {lat,lon}=req.body||{}
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return res.status(400).end()
 const query='[out:json][timeout:15];nwr["shop"="supermarket"](around:15000,'+lat.toFixed(3)+','+lon.toFixed(3)+');out center 1500;'
 try{
 const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:new URLSearchParams({data:query}),headers:{'User-Agent':'CompraCertaBeta/1.0'},signal:AbortSignal.timeout(19000)})
 if(!r.ok)throw Error()
 const data=await r.json()
 if(data.remark)throw Error()
 res.json(data.elements.map(({type,id,tags,center,lat,lon})=>({type,id,name:tags.name||tags.brand||'Supermercado',address:[tags['addr:street'],tags['addr:housenumber'],tags['addr:suburb']].filter(Boolean).join(', '),lat:center?.lat??lat,lon:center?.lon??lon})))
 }catch{res.status(503).json({error:'Busca indisponível'})}
}
