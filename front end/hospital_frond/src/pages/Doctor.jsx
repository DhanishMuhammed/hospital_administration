import React, { useState, useEffect } from "react";
import { 
  Card, 
  Row, 
  Col, 
  Table, 
  Button, 
  Form, 
  Modal, 
  Badge,
  InputGroup,
  Pagination,
  Navbar,
  Nav,
  Container,
  Dropdown
} from "react-bootstrap";
import { 
  Search, 
  FileText, 
  Person, 
  Calendar, 
  Download 
} from "react-bootstrap-icons";
import { useNavigate } from "react-router-dom";

function Doctor() {
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showTreatmentModal, setShowTreatmentModal] = useState(false);
  const [showLabResultsModal, setShowLabResultsModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [patientsPerPage] = useState(5);
  const [treatmentRecord, setTreatmentRecord] = useState({
    diagnosis: "",
    prescription: "",
    notes: "",
    followUpDate: ""
  });

  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user"));

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/");
  };

  // Mock data - replace with API calls
  useEffect(() => {
    const mockPatients = [
      {
        id: 1, name: "John Doe", age: 45, gender: "Male", 
        condition: "Hypertension", status: "Active",
        lastVisit: "2024-01-15", nextAppointment: "2024-02-15",
        labResults: [
          { test: "Blood Pressure", result: "140/90", date: "2024-01-15", status: "High" },
          { test: "Cholesterol", result: "200 mg/dL", date: "2024-01-15", status: "Normal" }
        ],
        treatmentHistory: [
          { date: "2024-01-15", diagnosis: "Hypertension Stage 1", prescription: "Lisinopril 10mg" }
        ]
      },
      {
        id: 2, name: "Jane Smith", age: 32, gender: "Female",
        condition: "Diabetes Type 2", status: "Active",
        lastVisit: "2024-01-10", nextAppointment: "2024-02-10",
        labResults: [
          { test: "Blood Sugar", result: "180 mg/dL", date: "2024-01-10", status: "High" },
          { test: "HbA1c", result: "7.8%", date: "2024-01-10", status: "High" }
        ],
        treatmentHistory: [
          { date: "2024-01-10", diagnosis: "Diabetes Type 2", prescription: "Metformin 500mg" }
        ]
      },
      {
        id: 3, name: "Robert Brown", age: 68, gender: "Male",
        condition: "Arthritis", status: "Follow-up",
        lastVisit: "2024-01-08", nextAppointment: "2024-03-08",
        labResults: [
          { test: "CRP", result: "8 mg/L", date: "2024-01-08", status: "Elevated" }
        ],
        treatmentHistory: []
      }
    ];
    
    setPatients(mockPatients);
    setFilteredPatients(mockPatients);
  }, []);

  // Search and filter patients
  useEffect(() => {
    const filtered = patients.filter(patient =>
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.condition.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredPatients(filtered);
    setCurrentPage(1);
  }, [searchTerm, patients]);

  // Pagination
  const indexOfLastPatient = currentPage * patientsPerPage;
  const indexOfFirstPatient = indexOfLastPatient - patientsPerPage;
  const currentPatients = filteredPatients.slice(indexOfFirstPatient, indexOfLastPatient);
  const totalPages = Math.ceil(filteredPatients.length / patientsPerPage);

  const handleUpdateTreatment = (patient) => {
    setSelectedPatient(patient);
    setShowTreatmentModal(true);
  };

  const handleViewLabResults = (patient) => {
    setSelectedPatient(patient);
    setShowLabResultsModal(true);
  };

  const handleSaveTreatment = () => {
    if (selectedPatient) {
      const updatedPatients = patients.map(patient =>
        patient.id === selectedPatient.id
          ? {
              ...patient,
              treatmentHistory: [
                ...patient.treatmentHistory,
                {
                  date: new Date().toISOString().split('T')[0],
                  diagnosis: treatmentRecord.diagnosis,
                  prescription: treatmentRecord.prescription
                }
              ]
            }
          : patient
      );
      setPatients(updatedPatients);
      setShowTreatmentModal(false);
      setTreatmentRecord({ diagnosis: "", prescription: "", notes: "", followUpDate: "" });
    }
  };

  const getStatusVariant = (status) => {
    switch(status) {
      case "Active": return "success";
      case "Follow-up": return "warning";
      case "Critical": return "danger";
      default: return "secondary";
    }
  };

  const getLabResultVariant = (status) => {
    switch(status) {
      case "High": return "danger";
      case "Elevated": return "warning";
      case "Normal": return "success";
      default: return "secondary";
    }
  };

  return (
    <div>
      {/* Navigation Bar */}
      <Navbar bg="light" expand="lg" className="shadow-sm">
        <Container fluid>
          <Navbar.Brand className="fw-bold text-primary">
            🏥 Hospital Doctor Portal
          </Navbar.Brand>
          
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="me-auto">
              <Nav.Link active>Patient Dashboard</Nav.Link>
              <Nav.Link>Appointments</Nav.Link>
              <Nav.Link>Medical Records</Nav.Link>
              <Nav.Link>Reports</Nav.Link>
            </Nav>
            
            <Nav>
              <Dropdown align="end">
                <Dropdown.Toggle variant="outline-primary" id="user-dropdown">
                  <Person className="me-2" />
                  Dr. {user?.name}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Header>
                    Dr. {user?.name}<br />
                    <small className="text-muted">{user?.email}</small>
                  </Dropdown.Header>
                  <Dropdown.Divider />
                  <Dropdown.Item>My Profile</Dropdown.Item>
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
            <h2>Doctor Dashboard</h2>
            <p className="text-muted">Welcome, Dr. {user?.name}! Manage your patients and treatments.</p>
          </Col>
        </Row>

        {/* Patient Overview Cards */}
        <Row className="mb-4">
          <Col md={3}>
            <Card className="text-center shadow-sm">
              <Card.Body>
                <Person size={30} className="text-primary mb-2" />
                <h4>{patients.length}</h4>
                <p>Total Patients</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center shadow-sm">
              <Card.Body>
                <Calendar size={30} className="text-warning mb-2" />
                <h4>{patients.filter(p => p.status === "Active").length}</h4>
                <p>Active Cases</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center shadow-sm">
              <Card.Body>
                <FileText size={30} className="text-success mb-2" />
                <h4>{patients.reduce((acc, patient) => acc + patient.labResults.length, 0)}</h4>
                <p>Lab Reports</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center shadow-sm">
              <Card.Body>
                <div className="text-info mb-2" style={{fontSize: '30px'}}>📋</div>
                <h4>{patients.reduce((acc, patient) => acc + patient.treatmentHistory.length, 0)}</h4>
                <p>Treatments Today</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Patient List Section */}
        <Card className="shadow-sm">
          <Card.Header className="bg-white">
            <Row className="align-items-center">
              <Col md={6}>
                <h5 className="mb-0">Patient Management</h5>
              </Col>
              <Col md={6}>
                <InputGroup>
                  <InputGroup.Text>
                    <Search />
                  </InputGroup.Text>
                  <Form.Control
                    placeholder="Search patients by name or condition..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </Col>
            </Row>
          </Card.Header>
          
          <Card.Body>
            <Table responsive hover>
              <thead className="table-light">
                <tr>
                  <th>Patient Name</th>
                  <th>Age/Gender</th>
                  <th>Condition</th>
                  <th>Status</th>
                  <th>Last Visit</th>
                  <th>Next Appointment</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentPatients.map(patient => (
                  <tr key={patient.id}>
                    <td>
                      <strong>{patient.name}</strong>
                    </td>
                    <td>{patient.age} / {patient.gender}</td>
                    <td>{patient.condition}</td>
                    <td>
                      <Badge bg={getStatusVariant(patient.status)}>
                        {patient.status}
                      </Badge>
                    </td>
                    <td>{patient.lastVisit}</td>
                    <td>{patient.nextAppointment}</td>
                    <td>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-1"
                        onClick={() => handleUpdateTreatment(patient)}
                      >
                        Update Treatment
                      </Button>
                      <Button
                        variant="outline-info"
                        size="sm"
                        className="me-1"
                        onClick={() => handleViewLabResults(patient)}
                      >
                        Lab Results
                      </Button>
                      <Button variant="outline-secondary" size="sm">
                        History
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="d-flex justify-content-center">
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
          </Card.Body>
        </Card>

        {/* Update Treatment Modal */}
        <Modal show={showTreatmentModal} onHide={() => setShowTreatmentModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>
              Update Treatment - {selectedPatient?.name}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Diagnosis</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={treatmentRecord.diagnosis}
                  onChange={(e) => setTreatmentRecord({
                    ...treatmentRecord,
                    diagnosis: e.target.value
                  })}
                  placeholder="Enter diagnosis..."
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Prescription</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={treatmentRecord.prescription}
                  onChange={(e) => setTreatmentRecord({
                    ...treatmentRecord,
                    prescription: e.target.value
                  })}
                  placeholder="Enter prescription details..."
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Treatment Notes</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={treatmentRecord.notes}
                  onChange={(e) => setTreatmentRecord({
                    ...treatmentRecord,
                    notes: e.target.value
                  })}
                  placeholder="Additional notes..."
                />
              </Form.Group>
              
              <Form.Group>
                <Form.Label>Follow-up Date</Form.Label>
                <Form.Control
                  type="date"
                  value={treatmentRecord.followUpDate}
                  onChange={(e) => setTreatmentRecord({
                    ...treatmentRecord,
                    followUpDate: e.target.value
                  })}
                />
              </Form.Group>
            </Form>

            {/* Previous Treatments */}
            {selectedPatient?.treatmentHistory.length > 0 && (
              <div className="mt-4">
                <h6>Treatment History</h6>
                {selectedPatient.treatmentHistory.map((treatment, index) => (
                  <Card key={index} className="mb-2">
                    <Card.Body className="py-2">
                      <small>
                        <strong>Date:</strong> {treatment.date} | 
                        <strong> Diagnosis:</strong> {treatment.diagnosis} | 
                        <strong> Prescription:</strong> {treatment.prescription}
                      </small>
                    </Card.Body>
                  </Card>
                ))}
              </div>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowTreatmentModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSaveTreatment}>
              Save Treatment
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Lab Results Modal */}
        <Modal show={showLabResultsModal} onHide={() => setShowLabResultsModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>
              Lab Results - {selectedPatient?.name}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {selectedPatient?.labResults.map((result, index) => (
              <Card key={index} className="mb-3">
                <Card.Header className="d-flex justify-content-between align-items-center">
                  <strong>{result.test}</strong>
                  <Badge bg={getLabResultVariant(result.status)}>
                    {result.status}
                  </Badge>
                </Card.Header>
                <Card.Body>
                  <p><strong>Result:</strong> {result.result}</p>
                  <p><strong>Date:</strong> {result.date}</p>
                  {result.notes && <p><strong>Notes:</strong> {result.notes}</p>}
                </Card.Body>
              </Card>
            ))}
            
            {selectedPatient?.labResults.length === 0 && (
              <p className="text-muted text-center">No lab results available.</p>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-primary">
              <Download className="me-1" />
              Download All Reports
            </Button>
            <Button variant="secondary" onClick={() => setShowLabResultsModal(false)}>
              Close
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </div>
  );
}

export default Doctor;