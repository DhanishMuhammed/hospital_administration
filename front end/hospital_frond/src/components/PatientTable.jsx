import React from "react";

const PatientTable = ({ patients }) => {
  return (
    <div className="card shadow-sm mb-4">
      <div className="card-header bg-info text-white">Patient Records</div>
      <div className="card-body table-responsive">
        <table className="table table-striped table-hover">
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Age</th>
              <th>Contact</th>
              <th>Assigned Doctor</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p, idx) => (
              <tr key={idx}>
                <td>{idx + 1}</td>
                <td>{p.name}</td>
                <td>{p.age}</td>
                <td>{p.contact}</td>
                <td>{p.assignedDoctor || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PatientTable;
