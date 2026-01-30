const express = require("express")
const router = express.Router()
const bcrypt = require("bcrypt")
const usermodel = require("../models/user_model")
const { register,logout, login, takeloan, payment } = require("../controllers/user_controller")
const { islogedin } = require("../middleware/islogedin")
const { email ,isborrower} = require("../middleware/message_loan_controll")
const loan_model = require("../models/loan_model")
const upload=require("../config/memorystorage")
const config=require("config")
const {admincreate,adminlogin} =require("../controllers/admin_controll")


router.post("/register",register);
router.post("/login",adminlogin, login)
router.get("/loan", islogedin,async function (req, res) {
    let user=await usermodel.findOne({email:req.user.email})
    res.render("loanform",{user})
})
router.get("/logout/:id",islogedin,logout )
router.post("/uploadpic",islogedin,upload.single("image"),async function(req,res){
    let user=await usermodel.findOne({email:req.user.email})
    let updated=await usermodel.findByIdAndUpdate({_id:user._id},{pic:req.file.buffer})
    req.flash("message","Your profile picture has been updated")
    res.redirect("/user/profile")
})
router.get("/upload",islogedin,async function(req,res){
    let user=await usermodel.findOne({email:req.user.email})
    res.render("upload_profile_pic.ejs",{user})
})
router.get("/defaultpic",islogedin,async function(req,res){
    let user=await usermodel.findOne({email:req.user.email})
    let updated=await usermodel.findByIdAndUpdate({_id:user._id},{pic:"user_profile.jpg"})
    req.flash("message","You profile picture is set to default")
    res.redirect("/user/profile")


})
router.get("/profile", islogedin, async function (req, res) {
    let user = await usermodel.findOne({email : req.user.email})
    let message = req.flash("message")
    res.render("userprofile", { user, message })
})
router.get("/loanstatus", islogedin,isborrower, async function (req, res) {
    let user = await usermodel.findOne({ email: req.user.email }).populate("loan")
    let Emi = {
        car: 36,
        home: 120,
        mobile: 6,
        personal: 3,
        education:36
    }
    const length=Emi[user.loan[0].loantype]
    const emi=Math.floor(user.loan[0].amount)/length
    res.render("status", { user,emi })
})

router.get("/installment", islogedin,isborrower, async function (req, res) {
    let user = await usermodel.findOne({ email: req.user.email }).populate("loan")
    let Emi = {
        car: 36,
        home: 120,
        mobile: 6,
        personal: 3,
        education:36
    }
    const length=Emi[user.loan[0].loantype]
    const emi=Math.floor(user.loan[0].amount)/length
     const date = new Date();
    date.setMonth(date.getMonth() + 1);
    const loan_date = date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
    res.render("installment", { user,emi,loan_date })
})
router.post("/payinstallment", islogedin,isborrower, payment,email)

router.post("/takeloan", islogedin, takeloan, email);
module.exports = router