const {OAuth2Client}=require('google-auth-library')
const client=new OAuth2Client()
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 const audience=process.env.GOOGLE_CLIENT_ID
 if(!audience)return res.status(503).end()
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json')||!req.body?.credential)return res.status(400).end()
 try{
 const ticket=await client.verifyIdToken({idToken:req.body.credential,audience})
 const {sub,name,email,email_verified}=ticket.getPayload()
 if(!sub||!email_verified)return res.status(401).end()
 res.json({sub,name,email})
 }catch{res.status(401).end()}
}
