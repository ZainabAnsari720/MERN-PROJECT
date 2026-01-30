const user_model = require("../models/user_model")
const loan_model = require("../models/loan_model")
const config = require("config")
const bcrypt = require("bcrypt")
const generatetoken = require("../utilities/user_token")

module.exports.register = async function (req, res) {
    try {
        let { myname, fathername, myid, myage, mypassword } = req.body
        let finduser = await user_model.findOne({ email: myid })
        if (finduser) {
            req.flash("error", "email already exist please login")
            res.redirect("/")
        }
       bcrypt.genSalt(10,async function (err, salt) {
           bcrypt.hash(mypassword, salt, async function (err, hash) {
                let user = await user_model.create({
                    username: myname,
                    email: myid,
                    password: hash,
                    fathername: fathername,
                    age: myage
                })
                let token = generatetoken.token(user)
                res.cookie("token", token, {
                    httpOnly: true,
                    secure: false,
                    sameSite: "Lax",
                    path: "/",
                    maxAge: 24 * 60 * 60 * 1000
                })
               return  res.redirect("/user/profile")
            })
        });
    } catch (err) {
        console.log("some thing with wrong with user register route")
    }
}

module.exports.login = async function (req, res) {
    try {
        const id = req.id
        const password = req.password
        let user = await user_model.findOne({ email: id })
        if (!user) {
            req.flash("error", "email or password incorrect")
            res.redirect("/")
        }
       bcrypt.compare(password, user.password, async function (err, result) {
            if (result) {
                const token = generatetoken.token(user)
                res.cookie("token", token, {
                    httpOnly: true,
                    secure: false,
                    sameSite: "Lax",
                    path: "/",
                    maxAge: 24 * 60 * 60 * 1000
                });
               
            } else {
                req.flash("error", "email or password incorrect")
                res.redirect("/")
            }
             console.log("logged")
        return res.redirect("/user/profile")
        });
    } catch (err) {
        console.log("some thing went wrong with login user routes",err.message)
    }

}
module.exports.logout = function (req, res) {
    res.cookie("token", "")
    req.flash("message", "you are loged in now")
    res.redirect("/")
}

module.exports.takeloan = async function (req, res, next) {
    let user = await user_model.findOne({ email: req.user.email })
    try {
        let { address, amount, name, loantype, contact } = req.body
        const loan = await loan_model.create({
            name: name,
            amount: amount,
            address: address,
            loantype: loantype,
            contact: contact,
            borrower: user._id,
            status: "pending"
        })

        let Emi = {
            200000: 36,
            2000000: 120,
            10000: 6,
            30000: 3,
            150000: 36
        }
        let months = Emi[amount] || ""

        for (let i = 1; i <= months; i++) {
            const date = new Date(); // base date
            date.setMonth(date.getMonth() + i); // modifies the date in place

            const loan_date = date.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric"


            });
            loan.installments.push(loan_date)
            await loan.save()
        }

        user.loan.push(loan._id)
        await user.save()
        req.message = "your loan are under pending state"
        next()

    } catch (err) {
        console.log("some error occured while ", err)
        res.send("no valid")
    }

}

module.exports.payment = async function (req, res, next) {
    const user = await user_model.findOne({ email: req.user.email }).populate("loan")
    let loan_id = user.loan[0]._id
    if (user.loan[0].installments.length === 1) {
        let loan = await loan_model.findByIdAndDelete({ _id: loan_id })
        let deleted_obj = await user_model.findByIdAndUpdate({ _id: user._id }, { $pop: { loan: -1 } })
        req.message = "You have paid your all the loan amount"
        // req.user=user
        next()


    } else {
        let deleted_obj = await loan_model.findByIdAndUpdate({ _id: user.loan[0]._id }, { $pop: { installments: -1 } })
        req.message = "Your payment has been successfully done"
        // req.user=user
        next()

    }

}