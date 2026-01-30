const mongoose=require("mongoose")
const debuger=require("debug")("development:my connection to MongoDb")
const config=require("config")
mongoose
.connect(`${config.get("MongoDB")}loan_app`)
.then((val)=>{
    debuger("connected")
})
.catch((err)=>{
    console.log(err)
})

module.exports=mongoose.connection