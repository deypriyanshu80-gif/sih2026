import Navbar from "./Navbar";
import './Card.css';

function Cards(){
    const mockData = {
    severity: "Moderate",
    frequency: "5.4 Hz",
    amplitude: "2.1 m/s²"
  };
    return(
      <div className="kpi-container">
      {/* Card 1 */}
      <div className="kpi-card">
        <h3 className="kpi-title">Current Severity</h3>
        <p className="kpi-value warning">{mockData.severity}</p>
      </div>

    
      <div className="kpi-card">
        <h3 className="kpi-title">Tremor Frequency</h3>
        <p className="kpi-value">{mockData.frequency}</p>
      </div>

     
      <div className="kpi-card">
        <h3 className="kpi-title">Peak Amplitude</h3>
        <p className="kpi-value">{mockData.amplitude}</p>
      </div>
    </div>
    )
}
  export default Cards;