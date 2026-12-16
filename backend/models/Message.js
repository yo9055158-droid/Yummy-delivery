const mongoose=require('mongoose');
module.exports=mongoose.model('Message',new mongoose.Schema({name:{type:String,required:true,trim:true,minlength:2,maxlength:100},email:{type:String,required:true,match:/^[^\s@]+@[^\s@]+\.[^\s@]+$/},phone:{type:String,required:true,match:/^(\+?20|0)?1[0125]\d{8}$/},message:{type:String,required:true,trim:true,minlength:10,maxlength:2000}},{timestamps:true}));
