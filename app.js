const express = require('express');
const app = express();
const path=require("path")
const user_router=require("./routes/user_router")
const admin_route=require("./routes/router_admin")
const index=require("./routes/index")
const flash=require("connect-flash")
const session=require("express-session")
const config=require("config")
const connection=require("./config/mongoose_connection")
const cookieParser = require('cookie-parser');
app.use(cookieParser());

app.use(express.json())
app.use(express.urlencoded({extended:true}))





app.set("view engine","ejs")




app.use(express.static(path.join(__dirname,"public")))


app.use(flash())
app.use(session({
  secret: `${config.get("express-secrete")}`,
  resave: false,
  saveUninitialized: false
}))


app.use("/",index)
app.use("/user",user_router)
app.use("/admin",admin_route)

app.listen(3000,function(err){
  console.log("listenning..... at 3000 port.")
})
