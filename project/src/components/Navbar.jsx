import React from 'react';
import  { useState, useEffect } from 'react';
import './Navbar.css';
import { useNavigate } from 'react-router-dom';


const Navbar = () => {
  const [deviceStatus,setdeviceStatus]=useState("CONNECTING..");
  const navigate=useNavigate();
  useEffect(()=>{
    const fetchStatus=async()=>{
      try{
      const state=await fetch("http://localhost:5000/app/status",{
        credentials:"include",
      });
      const json=await state.json();
      if(json && json.status)
      {
        setdeviceStatus(json.status);
      }
      }
      catch(err){
        console.log("could not fetch status",err);
        setdeviceStatus("OFFLINE");
      }
    };
    fetchStatus();
    const statusInterval=setInterval(fetchStatus,2000);
    return()=>{
      clearInterval(statusInterval);
    }

  },[]);
  const handleLogout=async()=>{
    try{
    const response=await fetch("http://localhost:5000/app/auth/logout",{
      method:"POST",
      credentials:"include",
    })
    if(response.ok)
    {
      navigate("/login");
      
    }
    else{
      console.error("Logout failed on the server.");
    }
  }catch(err)
  {
    console.log("logout frontend error:",err);
  }
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        
        <h2>NeuroGrip</h2> 
      </div>
      
      <div className="navbar-status">
        <div className="status-indicator">
          <h1>{deviceStatus}</h1>
        </div>
        <button onClick={handleLogout} className='logout-btn' style={{ cursor: 'pointer', padding: '8px 16px' }}>
          Log out
        </button>
        
      </div>
    </nav>
  );
};

export default Navbar;