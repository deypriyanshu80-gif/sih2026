import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
export default function Login(){
    const[Email,setEmail]=useState("");
    const[Password,setPassword]=useState("");
    const[error,setError]=useState("");
    const navigate=useNavigate();
    const handleSubmit=async(e)=>{
        e.preventDefault(e);
        setError("");
    
    try{
        const response=await fetch("http://localhost:5000/app/auth/login",{
            method:"POST",
            headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body:JSON.stringify({Email,Password}),
        })
        const data=respose.json();
        if(response.ok)
        {
            navigate("/dashboard");
        }
        else
        {
            setError(data.message);
        }
    }
    catch(err){
        console.log("login frontend error:",err);
        setError("Could not connect to the server.");
    }
    }
    //returning form data
    return(
        <div>
            <h2>
                Login
            </h2>
            <form onSubmit={handleSubmit} >
                <input type="email"
                value={Email} 
                placeholder="Email ID"
                onChange={(e)=>setEmail(e.target.value)}
                required />
                  <input type="password"
                value={Password}
                placeholder="Password"
                onChange={(e)=>setPassword(e.target.value)}
                required />
            </form>
        </div>
    )
}