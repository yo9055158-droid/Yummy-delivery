// MEALDB_PHOTO_PATCH
const express=require('express');
const path=require('path');
const crypto=require('crypto');
const {promisify}=require('util');
const mongoose=require('mongoose');
const connect=require('./db');
const Restaurant=require('./models/Restaurant');
const Order=require('./models/Order');
const User=require('./models/User');
const Message=require('./models/Message');
const app=express();
const scrypt=promisify(crypto.scrypt);
app.disable('x-powered-by');
app.use(express.json({limit:'100kb'}));
const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
function fail(status,message){throw Object.assign(new Error(message),{status});}
function validId(id){if(!mongoose.isObjectIdOrHexString(id))fail(400,'Invalid ID');return id;}
function object(body){if(!body||typeof body!=='object'||Array.isArray(body))fail(400,'JSON object required');return body;}
const hash=t=>crypto.createHash('sha256').update(t).digest('hex');
function token(req){return (req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('yummy_session='))?.slice(14)||'';}
const auth=wrap(async(req,res,next)=>{const t=token(req);if(!t)fail(401,'Please sign in first');req.user=await User.findOne({sessionHash:hash(t),sessionExpires:{$gt:new Date()}});if(!req.user)fail(401,'Please sign in again');next();});
async function session(res,user){const t=crypto.randomBytes(32).toString('hex');user.sessionHash=hash(t);user.sessionExpires=new Date(Date.now()+7*86400000);await user.save();res.cookie('yummy_session',t,{httpOnly:true,sameSite:'strict',secure:process.env.COOKIE_SECURE==='true',maxAge:7*86400000});return {name:user.name,email:user.email};}
function restaurantData(b){object(b);const fields=['name','cuisine','rating','time','fee','min','area','cover','menu'];const out={};for(const f of fields)if(b[f]!==undefined)out[f]=b[f];if(out.menu!==undefined){if(!Array.isArray(out.menu)||!out.menu.length||out.menu.length>50)fail(400,'Provide 1–50 menu dishes');out.menu=out.menu.map(m=>{object(m);const v={name:m.name,price:m.price,thumb:m.thumb||'/images/food/default.svg'};if(m._id||m.id)v._id=validId(m._id||m.id);return v;});}for(const v of [out.cover,...(out.menu||[]).map(m=>m.thumb)])if(v!==undefined&&(typeof v!=='string'||(!/^\/images\/food\/[\w-]+\.svg$/.test(v)&&!/^https:\/\/(?:www\.)?themealdb\.com\/images\/media\/meals\/[a-zA-Z0-9_.\/-]+$/.test(v))))fail(400,'Choose a local illustration or TheMealDB photo');if(out.time){const [a,b]=String(out.time).split('-').map(Number);if(a<1||b<a)fail(400,'Delivery time must be an increasing range');}return out;}
const jsonRestaurant=r=>{const x=r.toObject?r.toObject():r;return {...x,id:String(x._id),menu:x.menu.map(m=>({...m,id:String(m._id)}))};};
const jsonOrder=o=>{const x=o.toObject?o.toObject():o;return {...x,id:String(x._id),restaurantId:String(x.restaurantId),createdAt:new Date(x.createdAt).getTime()};};
app.get('/api/restaurants',wrap(async(req,res)=>{const filter={};if(req.query.cuisine&&req.query.cuisine!=='All'){if(typeof req.query.cuisine!=='string')fail(400,'Invalid cuisine');filter.cuisine=req.query.cuisine;}res.json((await Restaurant.find(filter).sort({name:1})).map(jsonRestaurant));}));
app.get('/api/restaurants/:id',wrap(async(req,res)=>{const r=await Restaurant.findById(validId(req.params.id));if(!r)fail(404,'Restaurant not found');res.json(jsonRestaurant(r));}));
// Management is intentionally open for this local classroom demo; protect it before public deployment.
app.post('/api/restaurants',wrap(async(req,res)=>{const r=await Restaurant.create(restaurantData(req.body));res.status(201).json(jsonRestaurant(r));}));
app.put('/api/restaurants/:id',wrap(async(req,res)=>{const r=await Restaurant.findById(validId(req.params.id));if(!r)fail(404,'Restaurant not found');r.set(restaurantData(req.body));await r.save();res.json(jsonRestaurant(r));}));
app.delete('/api/restaurants/:id',wrap(async(req,res)=>{const r=await Restaurant.findByIdAndDelete(validId(req.params.id));if(!r)fail(404,'Restaurant not found');res.json({message:'Restaurant deleted'});}));
app.post('/api/auth/register',wrap(async(req,res)=>{const {name,email,password}=object(req.body);if(typeof name!=='string'||name.trim().length<2||typeof email!=='string'||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())||typeof password!=='string'||password.length<6||password.length>128)fail(400,'Valid name, email and password (6–128 characters) required');const normalized=email.trim().toLowerCase();if(await User.exists({email:normalized}))fail(400,'Email already registered');const salt=crypto.randomBytes(16).toString('hex');const passwordHash=(await scrypt(password,salt,64)).toString('hex');const u=await User.create({name,email:normalized,salt,passwordHash});res.status(201).json(await session(res,u));}));
app.post('/api/auth/login',wrap(async(req,res)=>{const {email,password}=object(req.body);if(typeof email!=='string'||typeof password!=='string'||password.length>128)fail(400,'Email and password required');const u=await User.findOne({email:email.trim().toLowerCase()});if(!u||!crypto.timingSafeEqual(await scrypt(password,u.salt,64),Buffer.from(u.passwordHash,'hex')))fail(401,'Email or password is incorrect');res.json(await session(res,u));}));
app.get('/api/auth/me',auth,(req,res)=>res.json({name:req.user.name,email:req.user.email}));
app.post('/api/auth/logout',wrap(async(req,res)=>{const t=token(req);if(t)await User.updateOne({sessionHash:hash(t)},{$unset:{sessionHash:1,sessionExpires:1}});res.clearCookie('yummy_session',{httpOnly:true,sameSite:'strict',secure:process.env.COOKIE_SECURE==='true'}).json({message:'Signed out'});}));
app.get('/api/orders',auth,wrap(async(req,res)=>res.json((await Order.find({userId:req.user._id}).sort({createdAt:-1})).map(jsonOrder))));
app.get('/api/orders/:id',auth,wrap(async(req,res)=>{const o=await Order.findOne({_id:validId(req.params.id),userId:req.user._id});if(!o)fail(404,'Order not found');res.json(jsonOrder(o));}));
app.post('/api/orders',auth,wrap(async(req,res)=>{const b=object(req.body);const r=await Restaurant.findById(validId(b.restaurantId));if(!r)fail(404,'Restaurant not found');if(!Array.isArray(b.items)||!b.items.length||b.items.length>50)fail(400,'Select at least one dish');const seen=new Set();const items=b.items.map(i=>{object(i);const id=validId(i.id);const m=r.menu.id(id);if(!m||!Number.isInteger(i.qty)||i.qty<1||i.qty>99||seen.has(id))fail(400,'Invalid or duplicate menu item / quantity');seen.add(id);return {id,name:m.name,thumb:m.thumb,price:m.price,qty:i.qty};});const subtotal=items.reduce((s,i)=>s+i.price*i.qty,0);if(subtotal<r.min)fail(400,`Minimum order is ${r.min} EGP`);const promo=b.promo==='YUMMY10'?'YUMMY10':'';const discount=promo?Math.round(subtotal*.1):0;const o=await Order.create({userId:req.user._id,email:req.user.email,restaurantId:r._id,restaurantName:r.name,items,name:b.name,phone:typeof b.phone==='string'?b.phone.replace(/[\s-]/g,''):b.phone,address:b.address,note:b.note,payment:b.payment,subtotal,fee:r.fee,discount,total:subtotal+r.fee-discount,promo});res.status(201).json(jsonOrder(o));}));
app.post('/api/messages',wrap(async(req,res)=>{const b=object(req.body);await Message.create({name:b.name,email:b.email,phone:typeof b.phone==='string'?b.phone.replace(/[\s-]/g,''):b.phone,message:b.message});res.status(201).json({message:'Message saved'});}));
app.use('/api',(req,res)=>res.status(404).json({message:'API route not found'}));
app.use(express.static(path.join(__dirname,'../frontend')));
app.use((err,req,res,next)=>{const validation=['ValidationError','CastError','StrictModeError'].includes(err.name)||err.code===11000;const status=validation?400:err.status||500;if(status>=500)console.error(err);res.status(status).json({message:status>=500?'Server error':err.code===11000?'Duplicate value':err.message});});
if(require.main===module){connect().then(()=>app.listen(process.env.PORT||3000,()=>console.log(`Yummy: http://localhost:${process.env.PORT||3000}`))).catch(e=>{console.error('MongoDB connection failed:',e.message);process.exit(1);});}
module.exports=app;
