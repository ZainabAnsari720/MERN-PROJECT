const config=require("config")
const jwt =require("jsonwebtoken")
function generatetoken(user){
   return  jwt.sign({ id: user._id, email: user.email }, config.get("secrete_key"));
}
module.exports.token=generatetoken