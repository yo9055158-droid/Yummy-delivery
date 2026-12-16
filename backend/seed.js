const mongoose=require('mongoose');
const connect=require('./db');
const Restaurant=require('./models/Restaurant');
const data=require('./data');
(async()=>{try{await connect();let added=0;for(const restaurant of data){if(!await Restaurant.exists({name:restaurant.name})){await Restaurant.create(restaurant);added++;}}console.log(`Seed complete: ${added} added, ${await Restaurant.countDocuments()} restaurants total. Existing data retained.`);}catch(e){console.error('Seed failed:',e.message);process.exitCode=1;}finally{await mongoose.disconnect();}})();
