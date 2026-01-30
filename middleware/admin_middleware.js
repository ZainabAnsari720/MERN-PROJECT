const jwt = require("jsonwebtoken")
const config = require("config")

module.exports.isadminlogedin = function (req, res, next) {
    let copen = req.cookies.copen
    if (!copen || copen == "") {
        req.flash("message", "you are not logedin")
        return res.redirect("/")
    }
    else {
        jwt.verify(copen, config.get("owner-secrete"), function (err, decoded) {
            if (err) {
                req.flash("error", "Invalid or expired token");
                return res.redirect("/");
            }
            req.admin = decoded
            next()
        })

    }

}