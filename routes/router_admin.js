const express=require("express")
const router=express.Router()
const {isadminlogedin}=require("../middleware/admin_middleware")
const {adminlogout,alert}=require("../controllers/admin_controll")
const admin_model=require("../models/admin_model")
const usermodel=require("../models/user_model")
const loanmodel=require("../models/loan_model")
const {email}=require("../middleware/message_loan_controll")
const upload=require("../config/memorystorage")
const { payment } = require("../controllers/user_controller")


router.get("/",isadminlogedin,async function(req,res){
   const admin=await admin_model.findOne({email:req.admin.email})
   let message=req.flash("message")
   res.render("admin_panel",{message,admin})
})

router.get("/allusers",isadminlogedin,async function(req,res){
   let users=await usermodel.find().populate("loan")
   let message=req.flash("message")
   res.render("allusers",{message,users})
})

router.get("/delete/:id",isadminlogedin,async function(req,res){
   let user=await usermodel.findById({_id:req.params.id})
   if(user){
      let user=await usermodel.findByIdAndDelete({_id:req.params.id}).populate("loan")
      if(user.loan[0]){
         await loanmodel.findByIdAndDelete({_id:user.loan[0]._id})

      }
      req.flash("message","User deleted successfully")
      res.redirect("/admin/allusers")
   }
   res.send("error")
})

router.get("/deleteall",isadminlogedin,async function(req,res){
   try{

      let users=await usermodel.deleteMany({})
      let loan=await loanmodel.deleteMany({})
      req.flash("message","All users deleted")
      res.redirect("/admin/allusers")
   }catch(err){
      req.flash("message","users can not be deleted")
      res.redirect("/admin/allusers")
   }
})


router.get("/approvals",isadminlogedin,async function(req,res){
   let pendingloan=await loanmodel.find({status:"pending"}).populate("borrower")
   let message=req.flash("message")
   res.render("approval",{message,pendingloan})
})

router.get("/approveloan/:id",async function(req,res){
   let loanapprove=await loanmodel.findByIdAndUpdate({_id:req.params.id},{status:"approved"})
   req.flash("message","user have been approved for loan")
   res.redirect("/admin/approvals")
   req.message="Your Loan Approval has been confirmed successfully"
},payment)

router.get("/approveall",isadminlogedin,async function(req,res){
   let loanapprove=await loanmodel.updateMany({},{status:"approved"})
   req.flash("message","All users have been approved for loan")
   res.redirect("/admin/approvals")


})

router.get("/borrowers",isadminlogedin,async function(req,res){
   let approvedloan=await loanmodel.find({status:"approved"}).populate("borrower")
   res.render("borrowers",{approvedloan})
})

router.get("/userstatus/:id",isadminlogedin,async function(req,res){
     let user = await usermodel.findById({ _id:req.params.id }).populate("loan")
       let Emi = {
           car: 36,
           home: 120,
           mobile: 6,
           personal: 3,
           education:36
       }
       const length=Emi[user.loan[0].loantype]
       const emi=Math.floor(user.loan[0].amount)/length
       let message=req.flash("message")
       res.render("usersloanstatus", { user, emi,message})
})

router.get("/alert/:id",isadminlogedin,alert,email)

router.get("/upload",isadminlogedin,async function(req,res){
   let admin = await admin_model.findOne({email:req.admin.email})
   if(admin){

      res.render("upload_admin_pic",{admin})
   }else{
      res.send("admin not found")
   }

})
router.post("/uploadpic",isadminlogedin,upload.single("image"),async function(req,res){
          let admin=await admin_model.findOne({email:req.admin.email})
          let updated=await admin_model.findByIdAndUpdate({_id:admin._id},{pic:req.file.buffer})
          req.flash("message","Your profile picture has been updated")
          res.redirect("/admin")
})

router.get("/defaultpic",isadminlogedin,async function(req,res){
    let updated=await admin_model.findByIdAndUpdate({_id:req.admin.id},{pic:"admin_img.jpg"})
    req.flash("message","You profile picture is set to default")
    res.redirect("/admin")


})



router.get("/logout",isadminlogedin,adminlogout)

module.exports=router