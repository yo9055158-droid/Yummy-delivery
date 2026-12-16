const path=require('path');
require('dotenv').config({path:path.join(__dirname,'.env')});
const mongoose=require('mongoose');
module.exports=()=>mongoose.connect(process.env.MONGODB_URI||'mongodb://127.0.0.1:27017/yummy_delivery',{serverSelectionTimeoutMS:8000});
