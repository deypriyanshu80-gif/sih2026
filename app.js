const express=require("express");
const Data = require("./models/data");
const mongoose  = require("mongoose");

const app=express();
app.use(express.json()); //parsing json data
mongoose.connect("mongodb://127.0.0.1:27017/neuropulse")
.then(()=>{
    console.log("connected to mongoDB")
}
)
.catch((err)=>{
    console.log("mongodb connection error");
})
app.get("/",(req,res)=>{
    res.send("working");

})

app.post("/app/dashboard",async(req,res)=>{
    console.log(req.body);
    let newData= new Data(req.body);

    await newData.save();
    res.status(200).send("ok");
})
app.listen(5000,"0.0.0.0",()=>{
    console.log("server is listening");
})