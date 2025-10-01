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
  Alert,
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
  Upload,
  Download,
  Plus,
  Clock,
  CheckCircle,
  XCircle
} from "react-bootstrap-icons";
import { useNavigate } from "react-router-dom";

function Lab() {
  const [labTests, setLabTests] = useState([]);
  const [filteredTests, setFilteredTests] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedTest, setSelectedTest] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [testsPerPage] = useState(8);
  const [uploadData, setUploadData] = useState({
    patientId: "",
    testType: "",
    result: "",
    notes: "",
    file: null
  });
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user"));

  // Mock data - replace with API calls
  useEffect(() => {
    const mockLabTests = [
      {
        id: 1,
        patientName: "John Doe",
        patientId: "P001",
        testType: "Blood Test",
        requestedDate: "2024-01-15",
        status: "Completed",
        result: "Normal",
        labTechnician: "Lab Staff 1",
        completedDate: "2024-01-15",
        fileUrl: "/reports/blood_test_001.pdf"
      },
      {
        id: 2,
        patientName: "Jane Smith",
        patientId: "P002",
        testType: "Urine Analysis",
        requestedDate: "2024-01-16",
        status: "Pending",
        result: "Pending",
        labTechnician: "",
        completedDate: "",
        fileUrl: ""
      },
      {
        id: 3,
        patientName: "Robert Brown",
        patientId: "P003",
        testType: "X-Ray Chest",
        requestedDate: "2024-01-14",
        status: "In Progress",
        result: "Processing",
        labTechnician: "Lab Staff 2",
        completedDate: "",
        fileUrl: ""
      },
      {
        id: 4,
        patientName: "Maria Garcia",
        patientId: "P004",
        testType: "MRI Brain",
        requestedDate: "2024-01-13",
        status: "Completed",
        result: "Abnormal",
        labTechnician: "Lab Staff 1",
        completedDate: "2024-01-14",
        fileUrl: "/reports/mri_brain_004.pdf"
      },
      {
        id: 5,
        patientName: "David Wilson",
        patientId: "P005",
        testType: "ECG",
        requestedDate: "2024-01-17",
        status: "Pending",
        result: "Pending",
        labTechnician: "",
        completedDate: "",
        fileUrl: ""
      }
    ];
    
    setLabTests(mockLabTests);
    setFilteredTests(mockLabTests);
  }, []);

  // Search and filter tests
  useEffect(() => {
    const filtered = labTests.filter(test =>
      test.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.testType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.patientId.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredTests(filtered);
    setCurrentPage(1);
  }, [searchTerm, labTests]);

  // Pagination
  const indexOfLastTest = currentPage * testsPerPage;
  const indexOfFirstTest = indexOfLastTest - testsPerPage;
  const currentTests = filteredTests.slice(indexOfFirstTest, indexOfLastTest);
  const totalPages = Math.ceil(filteredTests.length / testsPerPage);

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/");
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadData({ ...uploadData, file });
    }
  };

  const simulateFileUpload = () => {
    setUploading(true);
    setUploadProgress(0);
    
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploading(false);
          
          // Add new test to the list
          const newTest = {
            id: labTests.length + 1,
            patientName: "New Patient",
            patientId: uploadData.patientId,
            testType: uploadData.testType,
            requestedDate: new Date().toISOString().split('T')[0],
            status: "Completed",
            result: uploadData.result,
            labTechnician: user?.name || "Lab Staff",
            completedDate: new Date().toISOString().split('T')[0],
            fileUrl: "/reports/new_report.pdf"
          };
          
          setLabTests([...labTests, newTest]);
          setShowUploadModal(false);
          setUploadData({
            patientId: "",
            testType: "",
            result: "",
            notes: "",
            file: null
          });
          
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const handleUploadResults = () => {
    if (!uploadData.patientId || !uploadData.testType || !uploadData.result) {
      alert("Please fill in all required fields");
      return;
    }
    simulateFileUpload();
  };

  const handleDownloadReport = (test) => {
    if (test.fileUrl) {
      // Simulate download
      const link = document.createElement('a');
      link.href = test.fileUrl;
      link.download = `lab_report_${test.patientId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      alert("No report available for download");
    }
  };

  const getStatusVariant = (status) => {
    switch(status) {
      case "Completed": return "success";
      case "In Progress": return "warning";
      case "Pending": return "secondary";
      default: return "secondary";
    }
  };

  const getResultVariant = (result) => {
    switch(result) {
      case "Normal": return "success";
      case "Abnormal": return "danger";
      case "Critical": return "danger";
      case "Processing": return "warning";
      case "Pending": return "secondary";
      default: return "secondary";
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case "Completed": return <CheckCircle className="text-success" />;
      case "In Progress": return <Clock className="text-warning" />;
      case "Pending": return <XCircle className="text-secondary" />;
      default: return <XCircle className="text-secondary" />;
    }
  };

  return (
    <div>
      {/* Navigation Bar */}
      <Navbar bg="light" expand="lg" className="shadow-sm">
        <Container fluid>
          <Navbar.Brand className="fw-bold text-primary">
            🏥 Hospital Lab System
          </Navbar.Brand>
          
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="me-auto">
              <Nav.Link active>Dashboard</Nav.Link>
              <Nav.Link>Test Requests</Nav.Link>
              <Nav.Link>Inventory</Nav.Link>
              <Nav.Link>Reports</Nav.Link>
            </Nav>
            
            <Nav>
              <Dropdown align="end">
                <Dropdown.Toggle variant="outline-primary" id="user-dropdown">
                  <Person className="me-2" />
                  {user?.name || "Lab Assistant"}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Header>
                    Lab Assistant<br />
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
            <h2>Laboratory Dashboard</h2>
            <p className="text-muted">Welcome, {user?.name}! Manage lab tests and results efficiently.</p>
          </Col>
        </Row>

        {/* Statistics Cards */}
        <Row className="mb-4">
          <Col md={3}>
            <Card className="text-center shadow-sm border-0">
              <Card.Body>
                <FileText size={30} className="text-primary mb-2" />
                <h4>{labTests.length}</h4>
                <p>Total Tests</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center shadow-sm border-0">
              <Card.Body>
                <Clock size={30} className="text-warning mb-2" />
                <h4>{labTests.filter(t => t.status === "Pending").length}</h4>
                <p>Pending Tests</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center shadow-sm border-0">
              <Card.Body>
                <CheckCircle size={30} className="text-success mb-2" />
                <h4>{labTests.filter(t => t.status === "Completed").length}</h4>
                <p>Completed Today</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center shadow-sm border-0">
              <Card.Body>
                <div className="text-info mb-2" style={{fontSize: '30px'}}>🔬</div>
                <h4>{labTests.filter(t => t.status === "In Progress").length}</h4>
                <p>In Progress</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Lab Tests Management */}
        <Card className="shadow-sm border-0">
          <Card.Header className="bg-white">
            <Row className="align-items-center">
              <Col md={6}>
                <h5 className="mb-0">Lab Test Management</h5>
              </Col>
              <Col md={4}>
                <InputGroup>
                  <InputGroup.Text>
                    <Search />
                  </InputGroup.Text>
                  <Form.Control
                    placeholder="Search by patient, test type, or ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </Col>
              <Col md={2}>
                <Button 
                  variant="primary" 
                  className="w-100"
                  onClick={() => setShowUploadModal(true)}
                >
                  <Plus className="me-1" />
                  Upload Results
                </Button>
              </Col>
            </Row>
          </Card.Header>
          
          <Card.Body>
            <Table responsive hover>
              <thead className="table-light">
                <tr>
                  <th>Test ID</th>
                  <th>Patient</th>
                  <th>Test Type</th>
                  <th>Requested Date</th>
                  <th>Status</th>
                  <th>Result</th>
                  <th>Lab Technician</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentTests.map(test => (
                  <tr key={test.id}>
                    <td>
                      <strong>#{test.id}</strong>
                    </td>
                    <td>
                      <div>
                        <strong>{test.patientName}</strong>
                        <br />
                        <small className="text-muted">ID: {test.patientId}</small>
                      </div>
                    </td>
                    <td>{test.testType}</td>
                    <td>{test.requestedDate}</td>
                    <td>
                      <Badge bg={getStatusVariant(test.status)}>
                        {getStatusIcon(test.status)} {test.status}
                      </Badge>
                    </td>
                    <td>
                      <Badge bg={getResultVariant(test.result)}>
                        {test.result}
                      </Badge>
                    </td>
                    <td>{test.labTechnician || "Not Assigned"}</td>
                    <td>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-1 mb-1"
                        onClick={() => handleDownloadReport(test)}
                        disabled={!test.fileUrl}
                      >
                        <Download size={14} />
                      </Button>
                      <Button
                        variant="outline-success"
                        size="sm"
                        className="me-1 mb-1"
                        onClick={() => {
                          setSelectedTest(test);
                          setShowUploadModal(true);
                        }}
                      >
                        <Upload size={14} />
                      </Button>
                      <Button variant="outline-info" size="sm" className="mb-1">
                        <FileText size={14} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="d-flex justify-content-between align-items-center">
                <div className="text-muted">
                  Showing {indexOfFirstTest + 1}-{Math.min(indexOfLastTest, filteredTests.length)} of {filteredTests.length} tests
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
          </Card.Body>
        </Card>

        {/* Upload Lab Results Modal */}
        <Modal show={showUploadModal} onHide={() => setShowUploadModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>
              {selectedTest ? `Upload Results - ${selectedTest.patientName}` : "Upload Lab Results"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {uploading && (
              <Alert variant="info">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span>Uploading report...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <ProgressBar now={uploadProgress} variant="success" />
              </Alert>
            )}
            
            <Form>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Patient ID *</Form.Label>
                    <Form.Control
                      type="text"
                      value={uploadData.patientId}
                      onChange={(e) => setUploadData({ ...uploadData, patientId: e.target.value })}
                      placeholder="Enter patient ID"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Test Type *</Form.Label>
                    <Form.Select
                      value={uploadData.testType}
                      onChange={(e) => setUploadData({ ...uploadData, testType: e.target.value })}
                      required
                    >
                      <option value="">Select Test Type</option>
                      <option value="Blood Test">Blood Test</option>
                      <option value="Urine Analysis">Urine Analysis</option>
                      <option value="X-Ray">X-Ray</option>
                      <option value="MRI">MRI</option>
                      <option value="CT Scan">CT Scan</option>
                      <option value="ECG">ECG</option>
                      <option value="Ultrasound">Ultrasound</option>
                      <option value="Biopsy">Biopsy</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Test Result *</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={uploadData.result}
                  onChange={(e) => setUploadData({ ...uploadData, result: e.target.value })}
                  placeholder="Enter detailed test results and findings..."
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Additional Notes</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={uploadData.notes}
                  onChange={(e) => setUploadData({ ...uploadData, notes: e.target.value })}
                  placeholder="Any additional notes or observations..."
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Upload Report File</Form.Label>
                <Form.Control
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  onChange={handleFileUpload}
                />
                <Form.Text className="text-muted">
                  Supported formats: PDF, JPG, PNG, DOC (Max: 10MB)
                </Form.Text>
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button 
              variant="secondary" 
              onClick={() => {
                setShowUploadModal(false);
                setSelectedTest(null);
                setUploadData({
                  patientId: "",
                  testType: "",
                  result: "",
                  notes: "",
                  file: null
                });
              }}
            >
              Cancel
            </Button>
            <Button 
              variant="primary" 
              onClick={handleUploadResults}
              disabled={uploading}
            >
              {uploading ? "Uploading..." : "Upload Results"}
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </div>
  );
}

export default Lab;