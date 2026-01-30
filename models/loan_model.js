const mongoose=require("mongoose")
const loanschema=mongoose.Schema({
    name:String,
    amount:{
        type:Number
    },
    loantype : String,
    borrower:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users"
    },
    date:{
        type:Date,
        default:new Date()
    },
    installments:[{
        type:String
    }],
    status:{
        type:String,
        default:"none"
    },
    address:String,
    contact:Number
})

module.exports=mongoose.model("loan",loanschema)
