const mongoose=require("mongoose");
const Schema=mongoose.Schema;
const UserSchema=new Schema({
    Name:{
        type:String,
        required:true,


    },
    Email:{
       type:String,
        required:true,
        unique:true,
    },
    Password:{
        type:String,
        required:true,
    },
    Role:{
        type:String,
        required:true,
        enum:['patient','doctor'],
        default:'patient',
    },
})
const User=mongoose.model('User',UserSchema);
module.exports=User;