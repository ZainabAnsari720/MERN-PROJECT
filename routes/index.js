const express=require("express")
const router=express.Router()


router.get("/",function(req,res){
    const message=req.flash("Error")
    res.render("index",{message})
})
router.get("/login",function(req,res){
    res.render("login")
})

module.exports=router