import { useState } from "react";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import "./App.css";

function Login() {
  const auth = getAuth();

  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");
    try {
      if (isSignup) {
        const res = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );
        await updateProfile(res.user, { displayName: name });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(err.message);
    }
  };
  <div className="task-card" style={{ maxWidth: 400, margin: "auto" }}></div>
  return (
    <div className="login-container">
      <div className="login-card">
        <h1>👋 Welcome Back</h1>
        <p style={{ opacity: 0.7 }}>Stay consistent. Stay strong 💪</p>

        {isSignup && (
          <input
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        )}

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button onClick={handleSubmit}>
          {isSignup ? "🚀 Create Account" : "🚀 Login"}
        </button>

        <p
          style={{ marginTop: 16, cursor: "pointer" }}
          onClick={() => setIsSignup(!isSignup)}
        >
          {isSignup ? "Already have an account?" : "New here?"}
        </p>
      </div>
    </div>
  );
}

export default Login;
