import React, { useState } from "react";

const AssignDoctor = ({ patients, doctors, onAssign }) => {
  const [patientIdx, setPatientIdx] = useState("");
  const [doctorName, setDoctorName] = useState("");

  const handleAssign = () => {
    if(patientIdx && doctorName){
      onAssign(patientIdx, doctorName);
      setPatientIdx("");
      setDoctorName("");
    }
  }

  return (
    <div className="card shadow-sm mb-4">
      <div className="card-header bg-warning text-dark">Assign Doctor</div>
      <div className="card-body row g-3">
        <div className="col-md-6">
          <select className="form-select" value={patientIdx} onChange={e => setPatientIdx(e.target.value)}>
            <option value="">Select Patient</option>
            {patients.map((p, idx) => <option key={idx} value={idx}>{p.name}</option>)}
          </select>
        </div>
        <div className="col-md-6">
          <select className="form-select" value={doctorName} onChange={e => setDoctorName(e.target.value)}>
            <option value="">Select Doctor</option>
            {doctors.map(doc => <option key={doc.id} value={doc.name}>{doc.name}</option>)}
          </select>
        </div>
        <div className="col-12">
          <button className="btn btn-warning w-100" onClick={handleAssign}>Assign</button>
        </div>
      </div>
    </div>
  );
};

export default AssignDoctor;
