import React, { useState, useEffect } from "react";
import { 
  Card, Row, Col, Table, Button, Form, Modal, Badge,
  InputGroup, Pagination, Navbar, Nav, Container, 
  Dropdown, Tabs, Tab, Alert, Spinner
} from "react-bootstrap";
import { 
  Search, Person, Calendar, Plus, FileText, Cash,
  Clock, CheckCircle, Telephone, Envelope, Pencil, Trash
} from "react-bootstrap-icons";
import { useNavigate } from "react-router-dom";

function Reception() {
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showBillingModal, setShowBillingModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [patientsPerPage] = useState(8);
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [newPatient, setNewPatient] = useState({
    name: "",
    age: "",
    gender: "",
    contactNumber: "",
    email: "",
    bloodGroup: "",
    emergencyContact: {
      name: "",
      relation: "",
      phone: ""
    }
  });

  const [billingData, setBillingData] = useState({
    service: "",
    amount: "",
    paymentMethod: "Cash",
    description: ""
  });

  const [assignData, setAssignData] = useState({
    doctorId: "",
    appointmentDate: "",
    reason: ""
  });

  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user"));

  // Mock doctors data
  const doctors = [
    { id: 1, name: "Dr. Smith", specialization: "Cardiology" },
    { id: 2, name: "Dr. Johnson", specialization: "Pediatrics" },
    { id: 3, name: "Dr. Wilson", specialization: "Orthopedics" },
    { id: 4, name: "Dr. Brown", specialization: "Dermatology" }
  ];

  // Get token from sessionStorage
  const getToken = () => {
    return sessionStorage.getItem("token");
  };

  // Fetch patients from API
  const fetchPatients = async () => {
    try {
      setLoading(true);
      const token = getToken();
      
      const res = await fetch("https://hospital-administration-backend.onrender.com/api/patients/", {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
      });

      if (!res.ok) {
        throw new Error(`Failed to fetch patients: ${res.status}`);
      }
      
      const data = await res.json();
      setPatients(data);
      setFilteredPatients(data);
    } catch (err) {
      setError("Failed to load patients: " + err.message);
      console.error("Error fetching patients:", err);
    } finally {
      setLoading(false);
    }
  };

  // Load patients on component mount
  useEffect(() => {
    fetchPatients();
  }, []);

  // Search and filter patients
  useEffect(() => {
    let filtered = patients;

    // Tab filtering
    if (activeTab === "active") {
      filtered = filtered.filter(patient => patient.status === "Active");
    } else if (activeTab === "inactive") {
      filtered = filtered.filter(patient => patient.status === "Inactive");
    } else if (activeTab === "outstanding") {
      filtered = filtered.filter(patient => (patient.totalBills || 0) > 0);
    }

    // Search filtering
    if (searchTerm) {
      filtered = filtered.filter(patient =>
        patient.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.contactNumber?.includes(searchTerm) ||
        patient.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.bloodGroup?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredPatients(filtered);
    setCurrentPage(1);
  }, [searchTerm, patients, activeTab]);

  // Pagination
  const indexOfLastPatient = currentPage * patientsPerPage;
  const indexOfFirstPatient = indexOfLastPatient - patientsPerPage;
  const currentPatients = filteredPatients.slice(indexOfFirstPatient, indexOfLastPatient);
  const totalPages = Math.ceil(filteredPatients.length / patientsPerPage);

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/");
  };

  // Register new patient with API
  const handleRegisterPatient = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const token = getToken();
      if (!token) {
        setError("No authentication token found. Please login again.");
        return;
      }

      const patientData = {
        name: newPatient.name,
        age: Number(newPatient.age),
        gender: newPatient.gender,
        contactNumber: newPatient.contactNumber,
        email: newPatient.email,
        bloodGroup: newPatient.bloodGroup,
        emergencyContact: newPatient.emergencyContact
      };

      const res = await fetch("https://hospital-administration-backend.onrender.com/api/patients/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(patientData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to register patient");
      }

      setSuccess("Patient registered successfully!");
      setShowPatientModal(false);
      
      // Reset form
      setNewPatient({
        name: "",
        age: "",
        gender: "",
        contactNumber: "",
        email: "",
        bloodGroup: "",
        emergencyContact: {
          name: "",
          relation: "",
          phone: ""
        }
      });

      // Refresh patients list
      fetchPatients();
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Edit patient
  const handleEditPatient = (patient) => {
    setSelectedPatient(patient);
    setNewPatient({
      name: patient.name || "",
      age: patient.age || "",
      gender: patient.gender || "",
      contactNumber: patient.contactNumber || "",
      email: patient.email || "",
      bloodGroup: patient.bloodGroup || "",
      emergencyContact: patient.emergencyContact || {
        name: "",
        relation: "",
        phone: ""
      }
    });
    setShowEditModal(true);
  };

  // Update patient
  const handleUpdatePatient = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const token = getToken();
      if (!token) {
        setError("No authentication token found. Please login again.");
        return;
      }

      const patientData = {
        name: newPatient.name,
        age: Number(newPatient.age),
        gender: newPatient.gender,
        contactNumber: newPatient.contactNumber,
        email: newPatient.email,
        bloodGroup: newPatient.bloodGroup,
        emergencyContact: newPatient.emergencyContact
      };

      const res = await fetch(`https://hospital-administration-backend.onrender.com/api/patients/${selectedPatient._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(patientData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to update patient");
      }

      setSuccess("Patient updated successfully!");
      setShowEditModal(false);
      
      // Reset form
      setNewPatient({
        name: "",
        age: "",
        gender: "",
        contactNumber: "",
        email: "",
        bloodGroup: "",
        emergencyContact: {
          name: "",
          relation: "",
          phone: ""
        }
      });

      // Refresh patients list
      fetchPatients();
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Delete patient
  const handleDeletePatient = async (patientId) => {
    if (window.confirm("Are you sure you want to delete this patient?")) {
      try {
        setLoading(true);
        const token = getToken();
        
        const res = await fetch(`https://hospital-administration-backend.onrender.com/api/patients/${patientId}`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          throw new Error("Failed to delete patient");
        }

        setSuccess("Patient deleted successfully!");
        fetchPatients();
      } catch (err) {
        setError("Failed to delete patient: " + err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  // Handle billing
  const handleCreateBill = () => {
    if (selectedPatient) {
      const updatedPatients = patients.map(patient =>
        patient._id === selectedPatient._id
          ? {
              ...patient,
              totalBills: (patient.totalBills || 0) + parseFloat(billingData.amount),
              outstandingBalance: (patient.outstandingBalance || 0) + parseFloat(billingData.amount)
            }
          : patient
      );
      setPatients(updatedPatients);
      setShowBillingModal(false);
      setBillingData({
        service: "",
        amount: "",
        paymentMethod: "Cash",
        description: ""
      });
      setSuccess("Bill created successfully!");
    }
  };

  // Handle doctor assignment
  const handleAssignDoctor = () => {
    if (selectedPatient) {
      const doctor = doctors.find(d => d.id === parseInt(assignData.doctorId));
      const updatedPatients = patients.map(patient =>
        patient._id === selectedPatient._id
          ? {
              ...patient,
              assignedDoctor: doctor?.name || "Not Assigned"
            }
          : patient
      );
      setPatients(updatedPatients);
      setShowAssignModal(false);
      setAssignData({
        doctorId: "",
        appointmentDate: "",
        reason: ""
      });
      setSuccess("Doctor assigned successfully!");
    }
  };

  const getStatusVariant = (status) => {
    switch(status) {
      case "Active": return "success";
      case "Inactive": return "secondary";
      case "Discharged": return "info";
      case "Transferred": return "warning";
      default: return "success";
    }
  };

  const getBalanceVariant = (balance) => {
    return (balance || 0) > 0 ? "danger" : "success";
  };

  return (
    <div>
      {/* Navigation Bar */}
      <Navbar bg="light" expand="lg" className="shadow-sm">
        <Container fluid>
          <Navbar.Brand className="fw-bold text-primary">
            🏥 Hospital Reception
          </Navbar.Brand>
          
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="me-auto">
              <Nav.Link active>Patient Management</Nav.Link>
              <Nav.Link>Appointments</Nav.Link>
              <Nav.Link>Billing</Nav.Link>
              <Nav.Link>Reports</Nav.Link>
            </Nav>
            
            <Nav>
              <Dropdown align="end">
                <Dropdown.Toggle variant="outline-primary" id="user-dropdown">
                  <Person className="me-2" />
                  {user?.name || "Receptionist"}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Header>
                    Receptionist<br />
                    <small className="text-muted">{user?.email}</small>
                  </Dropdown.Header>
                  <Dropdown.Divider />
                  <Dropdown.Item>Profile</Dropdown.Item>
                  <Dropdown.Item>Settings</Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={handleLogout}>
                    Logout
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Main Content */}
      <Container fluid className="mt-4">
        {/* Header */}
        <Row className="mb-4">
          <Col>
            <h2>Reception Dashboard</h2>
            <p className="text-muted">Welcome, {user?.name}! Manage patients, appointments, and billing.</p>
          </Col>
        </Row>

        {/* Alerts */}
        {error && <Alert variant="danger" onClose={() => setError("")} dismissible>{error}</Alert>}
        {success && <Alert variant="success" onClose={() => setSuccess("")} dismissible>{success}</Alert>}

        {/* Statistics Cards */}
        <Row className="mb-4">
          <Col md={3}>
            <Card className="text-center shadow-sm border-0">
              <Card.Body>
                <Person size={30} className="text-primary mb-2" />
                <h4>{patients.length}</h4>
                <p>Total Patients</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center shadow-sm border-0">
              <Card.Body>
                <CheckCircle size={30} className="text-success mb-2" />
                <h4>{patients.filter(p => p.status === "Active").length}</h4>
                <p>Active Patients</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center shadow-sm border-0">
              <Card.Body>
                <Cash size={30} className="text-warning mb-2" />
                <h4>${patients.reduce((acc, patient) => acc + (patient.outstandingBalance || 0), 0).toFixed(2)}</h4>
                <p>Outstanding Balance</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center shadow-sm border-0">
              <Card.Body>
                <Calendar size={30} className="text-info mb-2" />
                <h4>12</h4>
                <p>Today's Appointments</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Patient Management */}
        <Card className="shadow-sm border-0">
          <Card.Header className="bg-white">
            <Row className="align-items-center">
              <Col md={4}>
                <h5 className="mb-0">Patient Management</h5>
              </Col>
              <Col md={4}>
                <InputGroup>
                  <InputGroup.Text>
                    <Search />
                  </InputGroup.Text>
                  <Form.Control
                    placeholder="Search patients by name, phone, email, or blood group..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </Col>
              <Col md={4}>
                <div className="d-flex gap-2">
                  <Button 
                    variant="primary"
                    onClick={() => setShowPatientModal(true)}
                    disabled={loading}
                  >
                    {loading ? <Spinner animation="border" size="sm" /> : <Plus className="me-1" />}
                    Register Patient
                  </Button>
                </div>
              </Col>
            </Row>
          </Card.Header>
          
          <Card.Body>
            {/* Tabs for filtering */}
            <Tabs
              activeKey={activeTab}
              onSelect={(tab) => setActiveTab(tab)}
              className="mb-3"
            >
              <Tab eventKey="all" title={`All Patients (${patients.length})`} />
              <Tab eventKey="active" title={`Active (${patients.filter(p => p.status === "Active").length})`} />
              <Tab eventKey="inactive" title={`Inactive (${patients.filter(p => p.status === "Inactive").length})`} />
              <Tab eventKey="outstanding" title={`Outstanding (${patients.filter(p => (p.outstandingBalance || 0) > 0).length})`} />
            </Tabs>

            {loading ? (
              <div className="text-center py-4">
                <Spinner animation="border" variant="primary" />
                <p className="mt-2">Loading patients...</p>
              </div>
            ) : (
              <>
                <Table responsive hover>
                  <thead className="table-light">
                    <tr>
                      <th>#</th>
                      <th>Patient Name</th>
                      <th>Contact Info</th>
                      <th>Age/Gender</th>
                      <th>Blood Group</th>
                      <th>Assigned Doctor</th>
                      <th>Bill Amount</th>
                      <th>Registered Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentPatients.map((patient, index) => (
                      <tr key={patient._id}>
                        <td>{indexOfFirstPatient + index + 1}</td>
                        <td>
                          <strong>{patient.name}</strong>
                        </td>
                        <td>
                          <div>
                            <div>
                              <Telephone size={12} className="me-1" />
                              {patient.contactNumber}
                            </div>
                            {patient.email && (
                              <div>
                                <Envelope size={12} className="me-1" />
                                {patient.email}
                              </div>
                            )}
                          </div>
                        </td>
                        <td>
                          {patient.age} / {patient.gender}
                        </td>
                        <td>
                          {patient.bloodGroup ? (
                            <Badge bg="info">{patient.bloodGroup}</Badge>
                          ) : (
                            <span className="text-muted">Not set</span>
                          )}
                        </td>
                        <td>
                          {patient.assignedDoctor ? (
                            <Badge bg="primary">{patient.assignedDoctor}</Badge>
                          ) : (
                            <span className="text-muted">Not assigned</span>
                          )}
                        </td>
                        <td>
                          <Badge bg={getBalanceVariant(patient.outstandingBalance)}>
                            ${(patient.outstandingBalance || 0).toFixed(2)}
                          </Badge>
                        </td>
                        <td>
                          {new Date(patient.createdAt).toLocaleDateString()}
                        </td>
                        <td>
                          <div className="d-flex flex-wrap gap-1">
                            <Button
                              variant="outline-success"
                              size="sm"
                              onClick={() => {
                                setSelectedPatient(patient);
                                setShowBillingModal(true);
                              }}
                              title="Create Bill"
                            >
                              <Cash size={12} />
                            </Button>
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => {
                                setSelectedPatient(patient);
                                setShowAssignModal(true);
                              }}
                              title="Assign Doctor"
                            >
                              <Person size={12} />
                            </Button>
                            <Button
                              variant="outline-warning"
                              size="sm"
                              onClick={() => handleEditPatient(patient)}
                              title="Edit Patient"
                            >
                              <Pencil size={12} />
                            </Button>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => handleDeletePatient(patient._id)}
                              title="Delete Patient"
                            >
                              <Trash size={12} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="text-muted">
                      Showing {indexOfFirstPatient + 1}-{Math.min(indexOfLastPatient, filteredPatients.length)} of {filteredPatients.length} patients
                    </div>
                    <Pagination>
                      <Pagination.Prev 
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(currentPage - 1)}
                      />
                      {[...Array(totalPages)].map((_, index) => (
                        <Pagination.Item
                          key={index + 1}
                          active={index + 1 === currentPage}
                          onClick={() => setCurrentPage(index + 1)}
                        >
                          {index + 1}
                        </Pagination.Item>
                      ))}
                      <Pagination.Next
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(currentPage + 1)}
                      />
                    </Pagination>
                  </div>
                )}
              </>
            )}
          </Card.Body>
        </Card>

        {/* Register Patient Modal */}
        <Modal show={showPatientModal} onHide={() => setShowPatientModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>Register New Patient</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Row>
                <Col md={12}>
                  <Form.Group className="mb-3">
                    <Form.Label>Full Name *</Form.Label>
                    <Form.Control
                      type="text"
                      value={newPatient.name}
                      onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                      placeholder="Enter full name"
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Age *</Form.Label>
                    <Form.Control
                      type="number"
                      value={newPatient.age}
                      onChange={(e) => setNewPatient({ ...newPatient, age: e.target.value })}
                      placeholder="Enter age"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Gender *</Form.Label>
                    <Form.Select
                      value={newPatient.gender}
                      onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value })}
                      required
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Contact Number *</Form.Label>
                    <Form.Control
                      type="tel"
                      value={newPatient.contactNumber}
                      onChange={(e) => setNewPatient({ ...newPatient, contactNumber: e.target.value })}
                      placeholder="Enter phone number"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      value={newPatient.email}
                      onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })}
                      placeholder="Enter email address"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Blood Group</Form.Label>
                <Form.Select
                  value={newPatient.bloodGroup}
                  onChange={(e) => setNewPatient({ ...newPatient, bloodGroup: e.target.value })}
                >
                  <option value="">Select Blood Group</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Emergency Contact Name</Form.Label>
                <Form.Control
                  type="text"
                  value={newPatient.emergencyContact?.name || ""}
                  onChange={(e) => setNewPatient({ 
                    ...newPatient, 
                    emergencyContact: { ...newPatient.emergencyContact, name: e.target.value } 
                  })}
                  placeholder="Emergency contact name"
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Emergency Contact Phone</Form.Label>
                <Form.Control
                  type="tel"
                  value={newPatient.emergencyContact?.phone || ""}
                  onChange={(e) => setNewPatient({ 
                    ...newPatient, 
                    emergencyContact: { ...newPatient.emergencyContact, phone: e.target.value } 
                  })}
                  placeholder="Emergency contact phone"
                />
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowPatientModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleRegisterPatient} disabled={loading}>
              {loading ? "Registering..." : "Register Patient"}
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Edit Patient Modal */}
        <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>Edit Patient - {selectedPatient?.name}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Row>
                <Col md={12}>
                  <Form.Group className="mb-3">
                    <Form.Label>Full Name *</Form.Label>
                    <Form.Control
                      type="text"
                      value={newPatient.name}
                      onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                      placeholder="Enter full name"
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Age *</Form.Label>
                    <Form.Control
                      type="number"
                      value={newPatient.age}
                      onChange={(e) => setNewPatient({ ...newPatient, age: e.target.value })}
                      placeholder="Enter age"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Gender *</Form.Label>
                    <Form.Select
                      value={newPatient.gender}
                      onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value })}
                      required
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Contact Number *</Form.Label>
                    <Form.Control
                      type="tel"
                      value={newPatient.contactNumber}
                      onChange={(e) => setNewPatient({ ...newPatient, contactNumber: e.target.value })}
                      placeholder="Enter phone number"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      value={newPatient.email}
                      onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })}
                      placeholder="Enter email address"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Blood Group</Form.Label>
                <Form.Select
                  value={newPatient.bloodGroup}
                  onChange={(e) => setNewPatient({ ...newPatient, bloodGroup: e.target.value })}
                >
                  <option value="">Select Blood Group</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Emergency Contact Name</Form.Label>
                <Form.Control
                  type="text"
                  value={newPatient.emergencyContact?.name || ""}
                  onChange={(e) => setNewPatient({ 
                    ...newPatient, 
                    emergencyContact: { ...newPatient.emergencyContact, name: e.target.value } 
                  })}
                  placeholder="Emergency contact name"
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Emergency Contact Phone</Form.Label>
                <Form.Control
                  type="tel"
                  value={newPatient.emergencyContact?.phone || ""}
                  onChange={(e) => setNewPatient({ 
                    ...newPatient, 
                    emergencyContact: { ...newPatient.emergencyContact, phone: e.target.value } 
                  })}
                  placeholder="Emergency contact phone"
                />
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleUpdatePatient} disabled={loading}>
              {loading ? "Updating..." : "Update Patient"}
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Billing Modal */}
        <Modal show={showBillingModal} onHide={() => setShowBillingModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Create Bill - {selectedPatient?.name}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Service *</Form.Label>
                <Form.Select
                  value={billingData.service}
                  onChange={(e) => setBillingData({ ...billingData, service: e.target.value })}
                  required
                >
                  <option value="">Select Service</option>
                  <option value="Consultation">Consultation</option>
                  <option value="Lab Test">Lab Test</option>
                  <option value="X-Ray">X-Ray</option>
                  <option value="MRI Scan">MRI Scan</option>
                  <option value="Surgery">Surgery</option>
                  <option value="Medication">Medication</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Amount ($) *</Form.Label>
                <Form.Control
                  type="number"
                  value={billingData.amount}
                  onChange={(e) => setBillingData({ ...billingData, amount: e.target.value })}
                  placeholder="Enter amount"
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Payment Method</Form.Label>
                <Form.Select
                  value={billingData.paymentMethod}
                  onChange={(e) => setBillingData({ ...billingData, paymentMethod: e.target.value })}
                >
                  <option value="Cash">Cash</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Insurance">Insurance</option>
                  <option value="Online">Online Payment</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={billingData.description}
                  onChange={(e) => setBillingData({ ...billingData, description: e.target.value })}
                  placeholder="Service description"
                />
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowBillingModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCreateBill}>
              Create Bill
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Assign Doctor Modal */}
        <Modal show={showAssignModal} onHide={() => setShowAssignModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Assign Doctor - {selectedPatient?.name}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Select Doctor *</Form.Label>
                <Form.Select
                  value={assignData.doctorId}
                  onChange={(e) => setAssignData({ ...assignData, doctorId: e.target.value })}
                  required
                >
                  <option value="">Choose a doctor</option>
                  {doctors.map(doctor => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.name} - {doctor.specialization}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Appointment Date *</Form.Label>
                <Form.Control
                  type="datetime-local"
                  value={assignData.appointmentDate}
                  onChange={(e) => setAssignData({ ...assignData, appointmentDate: e.target.value })}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Reason for Visit</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={assignData.reason}
                  onChange={(e) => setAssignData({ ...assignData, reason: e.target.value })}
                  placeholder="Reason for appointment"
                />
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowAssignModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleAssignDoctor}>
              Assign Doctor
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </div>
  );
}

export default Reception;
