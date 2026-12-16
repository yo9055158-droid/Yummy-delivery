// Place in yummy-delivery/backend. Run: node backend/restore-mealdb.js
// Imports original Phase 1 meal data into the Phase 2 MongoDB database.
const fs = require('node:fs/promises');
const path = require('node:path');
const mongoose = require('mongoose');
const connect = require('./db');
const Restaurant = require('./models/Restaurant');
const seeds = require('./data');
const API = 'https://www.themealdb.com/api/json/v1/1/';
const sources = {
 'Koshary Corner':['a','Egyptian'], 'Pasta Piazza':['a','Italian'],
 'Burger Yard':['a','American'], 'Tandoor House':['a','Indian'],
 'Taco Loco':['a','Mexican'], 'Tagine Palace':['a','Moroccan'],
 'Wok Express':['a','Chinese'], 'Sweet Spot':['c','Dessert'],
 'Levant Grill':['a','Lebanese'], 'Sea Breeze':['c','Seafood'],
 'Green Bowl':['c','Vegetarian'], 'Breakfast Club':['c','Breakfast']
};
const validPhoto = value => typeof value === 'string' && /^https:\/\/(?:www\.)?themealdb\.com\/images\/media\/meals\/[a-zA-Z0-9_.\/-]+$/.test(value);
const key = s => s.trim().toLowerCase();
async function getMeals(source){
 const url = new URL('filter.php',API); url.searchParams.set(...source);
 const response = await fetch(url,{signal:AbortSignal.timeout(25000)});
 if(!response.ok)throw new Error('TheMealDB HTTP '+response.status);
 const data=await response.json();
 const seen=new Set();
 return (Array.isArray(data.meals)?data.meals:[]).filter(m=>{
  if(typeof m.strMeal!=='string'||!m.strMeal.trim()||m.strMeal.length>120||!/^\d+$/.test(m.idMeal)||!validPhoto(m.strMealThumb)||seen.has(key(m.strMeal)))return false;
  seen.add(key(m.strMeal));return true;
 }).slice(0,12);
}
async function patchManagement(){
 const server=path.join(__dirname,'server.js');
 const manage=path.join(__dirname,'../frontend/js/manage.js');
 let s=await fs.readFile(server,'utf8'), m=await fs.readFile(manage,'utf8');
 if(!s.includes('MEALDB_PHOTO_PATCH')){
  const old=String.raw`!/^\/images\/food\/[\w-]+\.svg$/.test(v)`;
  const replacement=String.raw`(!/^\/images\/food\/[\w-]+\.svg$/.test(v)&&!/^https:\/\/(?:www\.)?themealdb\.com\/images\/media\/meals\/[a-zA-Z0-9_.\/-]+$/.test(v))`;
  if(!s.includes(old))throw new Error('Unexpected server.js version; no menus changed.');
  s='// MEALDB_PHOTO_PATCH\n'+s.replace(old,replacement).replace('Choose a local food illustration','Choose a local illustration or TheMealDB photo');
 }
 if(!m.includes('MEALDB_PHOTO_PATCH')){
  const edits=[
   ["row.dataset.id=d.id||'';", "row.dataset.id=d.id||'';row.dataset.thumb=d.thumb||'';"],
   ["function edit(r){editing=r.id;", "function edit(r){editing=r.id;if(![...$('mCover').options].some(o=>o.value===r.cover)){const opt=document.createElement('option');opt.value=r.cover;opt.textContent='Current restaurant photo';$('mCover').append(opt);}"],
   ['thumb:cover}))','thumb:r.dataset.thumb||cover}))']
  ];
  for(const [a,b] of edits){if(!m.includes(a))throw new Error('Unexpected manage.js version; no menus changed.');m=m.replace(a,b);}
  m='// MEALDB_PHOTO_PATCH\n'+m;
 }
 await fs.writeFile(server,s);await fs.writeFile(manage,m);
}
(async()=>{
 let updated=0, skipped=0;
 try{
  await connect();
  // Backup original menu information before modifying it. No users/orders touched.
  const backup=[]; const work=[];
  for(const seed of seeds){
   const source=sources[seed.name];if(!source)continue;
   const r=await Restaurant.findOne({name:seed.name});if(!r)continue;
   const original=r.menu.length===seed.menu.length && r.menu.every((m,i)=>m.name===seed.menu[i].name&&m.price===seed.menu[i].price);
   if(!original){console.log('Skipped existing/custom menu:',r.name);skipped++;continue;}
   try{
    const meals=await getMeals(source);
    if(!meals.length){console.warn('No API meals; kept existing menu:',r.name);skipped++;continue;}
    const items=meals.map(m=>{const prev=r.menu.find(x=>key(x.name)===key(m.strMeal));return {...(prev?{_id:prev._id}:{}),name:m.strMeal,price:prev?prev.price:55+(Number(m.idMeal)%16)*8,thumb:m.strMealThumb};});
    backup.push({_id:r._id,name:r.name,cover:r.cover,menu:r.menu.map(m=>m.toObject())});
    work.push({id:r._id,updatedAt:r.updatedAt,name:r.name,items});
   }catch(e){console.warn('Kept existing menu:',r.name,e.message);skipped++;}
  }
  if(!work.length){console.log('No menus imported. Check the messages above.');return;}
  const backupFile=path.join(__dirname,'mealdb-backup-'+Date.now()+'.json');
  await fs.writeFile(backupFile,JSON.stringify(backup,null,2));
  await patchManagement();
  for(const w of work){
   const result=await Restaurant.updateOne({_id:w.id,updatedAt:w.updatedAt},{$set:{menu:w.items,cover:w.items[0].thumb}},{runValidators:true});
   if(result.modifiedCount){updated++;console.log('Imported:',w.name,'-',w.items.length,'meals');}else{skipped++;console.log('Skipped changed restaurant:',w.name);}
  }
  console.log(`Done. Imported ${updated} restaurants; skipped ${skipped}. Backup: ${backupFile}`);
  console.log('Restart the server, refresh the website, and empty old cart items if necessary.');
 }catch(e){console.error('Import failed:',e.message);process.exitCode=1;}finally{await mongoose.disconnect();}
})();
