import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const Register = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    setUsername("");
    setEmail("");
    setPassword("");
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!username || !email || !password) {
      setError("Please fill in all fields");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/auth/register", {
        username,
        email,
        password,
      });

      alert("Registered successfully");
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.msg || "User already exists");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h3 className="text-center">Register</h3>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleRegister} autoComplete="off">
          <input 
            className="form-control mb-3" 
            placeholder="Username" 
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="off"
            required 
          />
          <input 
            className="form-control mb-3" 
            placeholder="Email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="off"
            required 
          />

          <input
            className="form-control mb-2"
            type={show ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
          />

          <div className="form-check mb-3">
            <input type="checkbox" className="form-check-input" onChange={() => setShow(!show)} />
            <label className="form-check-label">Show Password</label>
          </div>

          <button className="btn auth-btn w-100">Register</button>
        </form>

        <p className="mt-3 text-center">
          Already have account? <Link to="/">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
