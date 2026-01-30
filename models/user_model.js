const mongoose=require("mongoose")

const userschema=mongoose.Schema({
    username:String,
    email:String,
    fathername:String,
    password:String,
    age:Number,
    loan:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"loan"
    }],
    pic:{
        type:Buffer,
        default:"user_profile.jpg"
    }
 
})

module.exports = mongoose.model("users",userschema)