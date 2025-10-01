import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("https://hospital-administration-backend.onrender.com/api/users/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.msg || "Login failed");
      } else {
        // Save token and user data in sessionStorage
        sessionStorage.setItem("token", data.token);
        sessionStorage.setItem("user", JSON.stringify(data));
        
        console.log("Login successful:", data);
        
        // Redirect based on role
        switch(data.role) {
          case "Admin":
            navigate("/admin");
            break;
          case "Doctor":
            navigate("/doctor");
            break;
          case "Receptionist":
            navigate("/reception");
            break;
          case "LabStaff":
            navigate("/lab");
            break;
          default:
            navigate("/dashboard"); // fallback
        }
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-primary">
      <div className="card shadow p-4" style={{ width: "400px" }}>
        <h2 className="text-center mb-4">Hospital Login</h2>
        {error && (
          <div className="alert alert-danger text-center">{error}</div>
        )}
        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button 
            type="submit" 
            className="btn btn-primary w-100"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
        <div className="d-flex justify-content-between mt-3">
          <a href="#" className="small text-decoration-none">
            Forgot Password?
          </a>
          <a href="#" className="small text-decoration-none">
            Register
          </a>
        </div>
        
        {/* Demo credentials hint */}
        <div className="mt-3 p-2 bg-light rounded small">
          <strong>Demo Credentials:</strong><br/>
          Admin: admin@hospital.com / admin123<br/>
          Doctor: doctor@hospital.com / doctor123<br/>
          Reception: reception@hospital.com / reception123<br/>
          Lab: lab@hospital.com / lab123
        </div>
      </div>
    </div>
  );
}

export default Login;
