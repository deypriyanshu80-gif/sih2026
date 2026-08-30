const express=require("express");
const router=express.Router();
const bcrypt=require("bcrypt");
const User=require("../models/User");
router.post('/signup',async(req,res)=>{
    try{
        const {Name,Email,Password}=req.body;
        const activeUser=await User.findOne({Email});
        if(activeUser)
        {
            return res.status(400).json({message:"email already in use"});
        }
        const hashed=await bcrypt.hash(Password,10);
        const newUser=new User({
            Name,
            Email,
            Password:hashed,
        });
        await newUser.save();
        res.status(201).json({message:"User Created Successfully"});

    }
    catch(error){
        console.log("Signup error :",error);
        res.status(500).json({message:"Error while signing in"});
    }
});
router.post('/login',async(req,res)=>{
    try{
    const {Email,Password}=req.body;
    const activeUser=await User.findOne({Email});
    if(!activeUser)
    {
        return res.status(401).json({message:"user invalid"});
    }
    //now checking if the current user password equals the active user password
    const isMatch=await bcrypt.compare(Password,activeUser.Password);
    if(!isMatch)
    {
        return res.status(401).json({message:"invalid password"});
    }
    req.session.userId=activeUser._id;
    return res.status(200).json({
        message:"user logged in",
        user:{Name:activeUser.Name,
            Email:activeUser.Email,
        }
    })
}catch(error){
     console.log("login error :",error);
        res.status(500).json({message:"error during login"});
}
})
router.post("/logout",(req,res)=>{
    //destroy the session on the server
    req.session.destroy((err)=>{
        if(err)
        {
            console.log("logout error :",err);
            return res.status(500).json({ message: "Could not log out" });
        }
        //clear the cookie from the browser. 
        // 'connect.sid' is the default name express-session gives the cookie
        res.clearCookie('connect.sid');
        return res.status(200).json({ message: "Logged out successfully" });
    })
})
module.exports=router;