import React, { useState, useEffect } from "react";
import { 
  Table, 
  Button, 
  Modal, 
  Form, 
  Card, 
  Row, 
  Col, 
  Alert,
  Navbar,
  Nav,
  Container,
  Dropdown
} from "react-bootstrap";
import { Person } from "react-bootstrap-icons";
import { useNavigate } from "react-router-dom";

function Admin() {
  const [showModal, setShowModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const [newUser, setNewUser] = useState({ 
    name: "", 
    email: "", 
    password: "",
    role: "Doctor" 
  });

  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user"));

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/");
  };

  // Fetch users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = sessionStorage.getItem("token");
      const res = await fetch("https://hospital-administration-backend.onrender.com/api/users/", {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Failed to fetch users");
      
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      setError("Failed to load users: " + err.message);
    }
  };

  const handleAddUser = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const token = sessionStorage.getItem("token");
      const res = await fetch("https://hospital-administration-backend.onrender.com/api/users/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(newUser),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.msg || "Failed to add user");
      }

      // Add new user to the list
      setUsers([...users, data]);
      setSuccess("User added successfully!");
      setShowModal(false);
      setNewUser({ name: "", email: "", password: "", role: "Doctor" });
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        const token = sessionStorage.getItem("token");
        const res = await fetch(`https://hospital-administration-backend.onrender.com/api/users/${userId}`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Failed to delete user");
        
        // Remove user from the list
        setUsers(users.filter(user => user._id !== userId));
        setSuccess("User deleted successfully!");
      } catch (err) {
        setError("Failed to delete user: " + err.message);
      }
    }
  };

  return (
    <div>
      {/* Navigation Bar */}
      <Navbar bg="light" expand="lg" className="shadow-sm">
        <Container fluid>
          <Navbar.Brand className="fw-bold text-primary">
            🏥 Hospital Admin Portal
          </Navbar.Brand>
          
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="me-auto">
              <Nav.Link active>User Management</Nav.Link>
              <Nav.Link>System Settings</Nav.Link>
              <Nav.Link>Reports</Nav.Link>
              <Nav.Link>Audit Log</Nav.Link>
            </Nav>
            
            <Nav>
              <Dropdown align="end">
                <Dropdown.Toggle variant="outline-primary" id="user-dropdown">
                  <Person className="me-2" />
                  {user?.name || "Admin"}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Header>
                    Administrator<br />
                    <small className="text-muted">{user?.email}</small>
                  </Dropdown.Header>
                  <Dropdown.Divider />
                  <Dropdown.Item>Profile</Dropdown.Item>
                  <Dropdown.Item>System Settings</Dropdown.Item>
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
      <Container className="mt-4">
        <h2 className="mb-4 text-center">Admin Dashboard</h2>

        {/* Alerts */}
        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        {/* Dashboard Cards */}
        <Row className="mb-4">
          <Col md={3}>
            <Card className="text-center shadow-sm">
              <Card.Body>
                <h4>{users.filter(u => u.role === "Doctor").length}</h4>
                <p>Doctors</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center shadow-sm">
              <Card.Body>
                <h4>{users.filter(u => u.role === "Receptionist").length}</h4>
                <p>Receptionists</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center shadow-sm">
              <Card.Body>
                <h4>{users.filter(u => u.role === "LabStaff").length}</h4>
                <p>Lab Staff</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center shadow-sm">
              <Card.Body>
                <h4>{users.length}</h4>
                <p>Total Users</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Manage Users */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4>Manage Users</h4>
          <Button onClick={() => setShowModal(true)}>+ Add User</Button>
        </div>

        <Table striped bordered hover>
          <thead className="table-dark">
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Role</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <tr key={user._id}>
                <td>{index + 1}</td>
                <td>{user.name}</td>
                <td>{user.role}</td>
                <td>{user.email}</td>
                <td>
                  <Button 
                    variant="danger" 
                    size="sm"
                    onClick={() => handleDeleteUser(user._id)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>

        {/* Add User Modal */}
        <Modal show={showModal} onHide={() => setShowModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Add New User</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Full Name</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter full name"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  required
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  placeholder="Enter email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  required
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  type="password"
                  placeholder="Enter temporary password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  required
                />
              </Form.Group>
              
              <Form.Group>
                <Form.Label>Role</Form.Label>
                <Form.Select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                >
                  <option value="Doctor">Doctor</option>
                  <option value="Receptionist">Receptionist</option>
                  <option value="LabStaff">Lab Staff</option>
                  <option value="Admin">Admin</option>
                </Form.Select>
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button 
              variant="primary" 
              onClick={handleAddUser}
              disabled={loading}
            >
              {loading ? "Adding..." : "Add User"}
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </div>
  );
}

export default Admin;
