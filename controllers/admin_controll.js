const config = require("config")
const admin_model = require("../models/admin_model")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
let admintoken = require("../utilities/admin_token")
const usermodel = require("../models/user_model")


module.exports.admincreate = async function (req, res) {
    let { myname, fathername, myid, myage, mypassword } = req.body

    bcrypt.genSalt(10,async function (err, salt) {
         bcrypt.hash(mypassword, salt, async function (err, hash) {
            let newadmin = await admin_model.create({
                adminname: myname,
                email: myid,
                password: hash
            })
            res.redirect("/admin")
        });
    });
}

module.exports.adminlogin = async function (req, res, next) {
    let { id, password } = req.body
    let admin = await admin_model.findOne({ email: id })
    if (admin) {
       bcrypt.compare(password, admin.password, async function (err, result) {
            if (result) {
                let copen = admintoken.copen(admin)
                res.cookie("copen", copen, {
                    httpOnly: true,
                    secure: false, // true only if using HTTPS
                    sameSite: "Lax",
                    path: "/",
                    maxAge: 24 * 60 * 60 * 1000
                })
                req.flash("message", "Admin you are LoggedIn")
                return res.redirect("/admin")
            } else {
                req.flash("message", "Email or password incorrect")
                res.redirect("/")
            }
        })
    } else {
        req.id = id
        req.password = password
        next()
    }
}


module.exports.alert = async function (req, res, next) {
    let user = await usermodel.findById({ _id: req.params.id })
    if (user) {
        req.message = "Due Date has come pay the installment now"
        req.user = user
        next()

    } else {
        req.flash("message", "message didi not send to user ")
        res.redirect(`/admin/userstatus/${req.params.id}`)
        next()
    }
}


module.exports.adminlogout = function (req, res) {
    res.cookie("copen", "")
    req.flash("message", "You are logged out now")
    res.redirect("/")
}