import Navbar from "./Navbar";
import './Card.css';

function Cards({data}){   //passing data instead of Data as props cant pass Data
  if (!data) {
    return <div className="kpi-container">Waiting for glove telemetry...</div>;
  }
    return(
      <>
      <div className="kpi-container">
      
      <div className="kpi-card">
        <h3 className="kpi-title">Status</h3>
        <p className="kpi-value warning">{data.current.analysis}</p>
      </div>

    
      <div className="kpi-card">
        <h3 className="kpi-title">Tremor Frequency</h3>
        <p className="kpi-value">{data.current.frequency}</p>
      </div>

     
      <div className="kpi-card">
        <h3 className="kpi-title">Tremor Score:</h3>
        <p className="kpi-value">{data.current.tremor_score}</p>
      </div>
     
     
    </div>
    <div className="kpi-container" style={{ paddingTop: 0 }}>
      <div className="kpi-card">
        <h3 className="kpi-title">Average Tremor Frequency</h3>
        <p className="kpi-value">{data.average10s.frequency} </p>

      </div>
      <div className="kpi-card">
      <h3 className="kpi-title">Average Tremor Score: </h3>
      <p className="kpi-value">{data.average10s.tremor_score}</p>
      </div>

    </div>
    </>
    )
}
  export default Cards;