const mongoose=require("mongoose")

const adminschema=mongoose.Schema({
    adminname:String,
    email:String,
    password:String,
    pic:{
        type:Buffer,
        default:"admin_img.jpg"
    }
})

module.exports=mongoose.model("admin",adminschema)