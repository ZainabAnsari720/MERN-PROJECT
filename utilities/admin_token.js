const config=require("config")
const jwt=require("jsonwebtoken")
function admintoken(admin){
   return jwt.sign({email: admin.email, id:admin._id}, config.get("owner-secrete"))
}
module.exports.copen=admintoken