import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
export default function Signup(){
    const[Name,setName]=useState("");
    const[Email,setEmail]=useState("");
    const[Password,setPassword]=useState("");
    const [error, setError] = useState("");
    const navigate=useNavigate();
    const handleSubmit=async(e)=>{
        e.preventDefault();
        setError("");
        try{
        const response=await fetch("http://localhost:5000/app/auth/signup",{
            method:"POST",
            headers: {
                "Content-Type": "application/json",
            },
            body:JSON.stringify({Name,Email,Password}),
        });
        const data=await response.json();//parses backend's res.json message
        if(response.ok)
        {
            navigate("/login");
        }
        else
        {
            setError(data.message);
        }
    }

    catch(err){
        console.log("frontend signup error:",err);
        setError("could not connect to server");

    }
    //jsx returns (formdata)
    return(
        <div>
            <h2>Sign up</h2>
            <form onSubmit={handleSubmit}>
                <input type="text"
               
                placeholder="full name"
                value={Name}
                onChange={(e)=>setName(e.target.value)}
                required />
                <input type="email"
                placeholder="Email address"
                value={Email}
                onChange={(e)=>setEmail(e.target.value)}
                required
                 />
                  <input type="password"
                placeholder="Password"
                value={Password}
                onChange={(e)=>setPassword(e.target.value)}
                required
                 />
                 <button type="submit">Create Account</button>
            </form>
        </div>

    )
}
}
