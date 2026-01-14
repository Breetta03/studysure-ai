import { useEffect, useState } from "react";
import { getAuth, onAuthStateChanged, signOut } from "firebase/auth";
import CreateTask from "./CreateTask";
import TaskList from "./TaskList";
import { getStreak } from "./streakService";
import Login from "./Login";

function App() {
  const [user, setUser] = useState(null);
  const [streak, setStreak] = useState(0);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);

  const auth = getAuth();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        await currentUser.reload(); // ✅ ensure displayName loaded
        const refreshedUser = auth.currentUser;
        setUser(refreshedUser);

        const count = await getStreak(refreshedUser.email);
        setStreak(count);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) return <p style={{ textAlign: "center" }}>Loading...</p>;
  if (!user) return <Login />;

  const bg = darkMode ? "#0f172a" : "#f8fafc";
  const text = darkMode ? "#f8fafc" : "#0f172a";
  const card = darkMode ? "#1e293b" : "#ffffff";

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: bg,
        color: text,
        padding: "24px",
        fontFamily: "Inter, Arial",
        transition: "0.3s",
      }}
    >
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        {/* HEADER */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <h1>👋 Hi, {user.displayName || "Learner"}</h1>
            <p style={{ opacity: 0.7 }}>Let’s stay accountable today</p>
          </div>

          <div className="header-actions">
            <button onClick={() => setDarkMode(!darkMode)}>🌙</button>
            <button onClick={() => signOut(auth)}> 🔒Logout</button>
          </div>
        </div>

        {/* STREAK */}
        <div
          style={{
            background: "var(--primary)",
            padding: "14px",
            borderRadius: "12px",
            color: "white",
            textAlign: "center",
            margin: "20px 0",
            fontWeight: "bold",
          }}
        >
          🔥 Current Streak: {streak} day{streak !== 1 ? "s" : ""}
        </div>

        {/* DASHBOARD */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "24px" }}>
          <CreateTask cardColor={card} user={user} />
          <TaskList cardColor={card} user={user} />
        </div>
      </div>
    </div>
  );
}

export default App;
