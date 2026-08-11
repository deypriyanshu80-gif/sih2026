import React from 'react';
import './Navbar.css';

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        {/* You can change this name later */}
        <h2>GloveTelemetry UI</h2> 
      </div>
      
      <div className="navbar-status">
        <div className="status-indicator">
          <span className="status-dot connected"></span>
          <span className="status-text">Sensor Active</span>
        </div>
        <div className="battery-status">
          <span className="battery-icon">🔋</span>
          <span className="battery-text">87%</span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;