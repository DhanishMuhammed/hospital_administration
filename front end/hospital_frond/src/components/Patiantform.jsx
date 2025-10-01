import React, { useState } from "react";

const PatientForm = ({ onAddPatient, doctors }) => {
  const [form, setForm] = useState({
    name: "", age: "", gender: "Male", contact: "", address: "", medicalHistory: "", assignedDoctor: ""
  });

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = e => {
    e.preventDefault();
    onAddPatient(form);
    setForm({ name: "", age: "", gender: "Male", contact: "", address: "", medicalHistory: "", assignedDoctor: "" });
  };

  return (
    <div className="card shadow-sm mb-4">
      <div className="card-header bg-primary text-white">
        Register Patient
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <input type="text" className="form-control" placeholder="Full Name" name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div className="col-md-3">
              <input type="number" className="form-control" placeholder="Age" name="age" value={form.age} onChange={handleChange} required />
            </div>
            <div className="col-md-3">
              <select className="form-select" name="gender" value={form.gender} onChange={handleChange}>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div className="col-md-6">
              <input type="text" className="form-control" placeholder="Contact Number" name="contact" value={form.contact} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
              <input type="text" className="form-control" placeholder="Address" name="address" value={form.address} onChange={handleChange} />
            </div>
            <div className="col-md-6">
              <select className="form-select" name="assignedDoctor" value={form.assignedDoctor} onChange={handleChange}>
                <option value="">Select Doctor</option>
                {doctors.map(doc => <option key={doc.id} value={doc.name}>{doc.name}</option>)}
              </select>
            </div>
            <div className="col-md-6">
              <textarea className="form-control" placeholder="Medical History" name="medicalHistory" value={form.medicalHistory} onChange={handleChange}></textarea>
            </div>
            <div className="col-12">
              <button type="submit" className="btn btn-primary w-100">Register Patient</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientForm;
