const jwt = require("jsonwebtoken")
const config = require("config")



module.exports.islogedin = function (req, res, next) {
    let token = req.cookies.token
    if (!token || token == "") {
        req.flash("error", "you are not loged in")
        return res.redirect("/");
    }
    else {
        jwt.verify(token, config.get("secrete_key"), function (err, decoded) {
            if (err) {
                req.flash("error", "Invalid or expired token");
                return res.redirect("/");
            }

            req.user = decoded
            next()
        });
    }
}