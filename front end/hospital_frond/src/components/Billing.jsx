import React, { useState } from "react";

const Billing = ({ patients }) => {
  const [selectedPatient, setSelectedPatient] = useState("");
  const [services, setServices] = useState([{ name: "", price: "" }]);

  const handleServiceChange = (idx, e) => {
    const newServices = [...services];
    newServices[idx][e.target.name] = e.target.value;
    setServices(newServices);
  };

  const addService = () => setServices([...services, { name: "", price: "" }]);
  const total = services.reduce((sum, s) => sum + Number(s.price || 0), 0);

  return (
    <div className="card shadow-sm mb-4">
      <div className="card-header bg-success text-white">Billing</div>
      <div className="card-body">
        <select className="form-select mb-3" value={selectedPatient} onChange={e => setSelectedPatient(e.target.value)}>
          <option value="">Select Patient</option>
          {patients.map((p, idx) => <option key={idx} value={p.name}>{p.name}</option>)}
        </select>

        {services.map((s, idx) => (
          <div className="row g-2 mb-2" key={idx}>
            <div className="col-md-8">
              <input type="text" className="form-control" placeholder="Service Name" name="name" value={s.name} onChange={e => handleServiceChange(idx, e)} />
            </div>
            <div className="col-md-4">
              <input type="number" className="form-control" placeholder="Price" name="price" value={s.price} onChange={e => handleServiceChange(idx, e)} />
            </div>
          </div>
        ))}

        <button className="btn btn-outline-primary mb-2" onClick={addService}>Add Service</button>
        <h5>Total: ${total}</h5>
        <button className="btn btn-success" disabled={!selectedPatient}>Generate Invoice</button>
      </div>
    </div>
  );
};

export default Billing;
