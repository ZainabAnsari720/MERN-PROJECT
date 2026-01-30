
const nodemailer = require("nodemailer");
const usermodel = require("../models/user_model");


module.exports.email = async function (req, res, next) {
    const transporter = nodemailer.createTransport({

        service: "gmail",
        auth: {
            user: "javedansari86938@gmail.com",       // Replace with your Gmail address
            pass: "xpvrbxskggfdnejt"          // Use an App Password (not your Gmail password)
        }
    });

    // Step 2: Define mail options
    const mailOptions = {
        from: "javedansari86938@gmail.com",
        to: `${req.user.email}`,         // Replace with recipient's email
        subject: "Loan Application Received",
        html: req.message
    };

    // Step 3: Send the email
    transporter.sendMail(mailOptions, async (error, info) => {
        console.log("running")
        if (error) {
            console.error("❌ Error sending email:", error);
            if (req.admin) {
                req.flash("message", "mesage did not get sended")
                res.redirect(`/admin/userstatus/${req.user._id}`)
            } else {
                req.flash("message", "error occured while sending email")
                res.redirect("/user")
            }

        } else {
            console.log("✅ Email sent successfully:", info.response);
            if (req.admin) {
                req.flash("message", "message sended")
                res.redirect(`/admin/userstatus/${req.user._id}`)
            } else {
                req.flash("message", req.message)
                res.redirect("/user/profile")
            }


        }
    });
}

module.exports.isborrower = async function (req, res, next) {
    let user = await usermodel.findOne({ email: req.user.email }).populate("loan")
    if (user.loan[0]) {
        next()
    }
    else {
        req.flash("message", "You have note taken a loan so you have not permission to see this")
        res.redirect("/user/profile")
    }
}
// Step 1: Create transporter
