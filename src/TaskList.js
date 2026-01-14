import { useEffect, useState } from "react";
import { db } from "./firebase";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  Timestamp,
  query,
  where,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";

import { generateQuestions, evaluateAnswers } from "./aiService";
import { updateStreak, getStreak } from "./streakService";
import { detectBehavior } from "./agentService";
import { generateRoutineSuggestion } from "./agentAI";
import Modal from "./Modal";

function TaskList({ cardColor }) {
  const [tasks, setTasks] = useState([]);
  const [agentShown, setAgentShown] = useState(false);
  const [filter, setFilter] = useState("all");
  const [aiMode, setAiMode] = useState("auto"); 
// "auto" | "manual"
  // 💬 Chat state
  const [showChat, setShowChat] = useState(false);
  const [chatTask, setChatTask] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState(["", ""]);
  const [step, setStep] = useState(0);

  // UI states
  const [modal, setModal] = useState({ open: false, msg: "" });
  const [toast, setToast] = useState({ show: false, msg: "" });

  const auth = getAuth();
  const user = auth.currentUser;

  // 🔹 Load tasks
  useEffect(() => {
    if (!user) return;

    const fetchTasks = async () => {
      const q = query(
        collection(db, "tasks"),
        where("email", "==", user.email)
      );
      const snap = await getDocs(q);
      setTasks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    };

    fetchTasks();
  }, [user]);

  // 🤖 Auto agent (ONLY if overdue exists)
  useEffect(() => {
  if (tasks.length === 0 || agentShown) return;

  const runAgent = async () => {
    const streak = await getStreak();
    const { signals, overdueTasks } = detectBehavior(tasks, streak);

    // 👉 show ONLY if overdue exists
    if (overdueTasks.length === 0) return;

    setAiMode("auto"); // ✅ IMPORTANT

    const suggestion = await generateRoutineSuggestion(signals);

    setModal({
      open: true,
      msg: suggestion, // ❌ no yes/no here
    });

    setAgentShown(true);
  };

  runAgent();
}, [tasks, agentShown]);

  // ✅ Start completion flow
  const markCompleted = async (task) => {
    const qs = await generateQuestions(task.topics || task.title);

    if (!qs || qs.length < 2) {
      setModal({ open: true, msg: "AI could not generate questions." });
      return;
    }

    setQuestions(qs);
    setAnswers(["", ""]);
    setStep(0);
    setChatTask(task);
    setShowChat(true);
  };

  // ➡️ Handle answers
  const sendAnswer = async () => {
    if (!answers[step].trim()) return;

    if (step === 0) {
      setStep(1);
      return;
    }

    const pass = await evaluateAnswers(questions, answers);

    if (!pass) {
      setModal({
        open: true,
        msg: "❌ Wrong answers.\nRevise and try again 💪",
      });
      closeChat();
      return;
    }

    await updateDoc(doc(db, "tasks", chatTask.id), {
      status: "completed",
      completed: true,
      lastCompletedDate: Timestamp.now(),
    });

    const newStreak = await updateStreak();

    setModal({
      open: true,
      msg: `✅ Task completed!\n🔥 Current Streak: ${newStreak}`,
    });

    closeChat();
    window.location.reload();
  };

  const closeChat = () => {
    setShowChat(false);
    setChatTask(null);
    setQuestions([]);
    setAnswers(["", ""]);
    setStep(0);
  };

  // 🔁 Reschedule
  const rescheduleTask = async (id) => {
    const newDate = prompt("New deadline (YYYY-MM-DD):");
    if (!newDate) return;

    const d = new Date(newDate);
    if (d <= new Date()) {
      setModal({ open: true, msg: "Choose a future date ❌" });
      return;
    }

    await updateDoc(doc(db, "tasks", id), {
      deadline: Timestamp.fromDate(d),
    });

    setModal({ open: true, msg: "Task rescheduled ✅" });
    window.location.reload();
  };

  // 🤖 Manual Fix button
  const handleAIFix = async () => {
  const streak = await getStreak();
  const { signals, overdueTasks } = detectBehavior(tasks, streak);

  // ❌ nothing to fix
  if (overdueTasks.length === 0) {
    setModal({
      open: true,
      msg: "Everything looks fine 🪻\nKeep going!",
    });
    return;
  }

  // ✅ manual mode
  setAiMode("manual");

  setModal({
    open: true,
    msg: "You have overdue tasks.\nDo you want to reschedule them automatically?",
  });
};

  // 🗑 Delete task
  const deleteTask = async (id) => {
    await deleteDoc(doc(db, "tasks", id));
    setTasks((prev) => prev.filter((t) => t.id !== id));

    setToast({ show: true, msg: "🗑️ Task deleted successfully" });
    setTimeout(() => setToast({ show: false, msg: "" }), 2000);
  };

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div className="header">
        <h2>📋 Your Tasks</h2>

        <button onClick={handleAIFix}>🤖 Fix My Schedule</button>
      </div>

      {/* Filters */}
      <div className="task-filters">
        <button onClick={() => setFilter("all")}>All</button>
        <button onClick={() => setFilter("pending")}>Pending</button>
        <button onClick={() => setFilter("completed")}>Completed</button>
      </div>

      {/* Task list */}
      {tasks
        .filter((task) => {
          if (filter === "completed") return task.status === "completed";
          if (filter === "pending") return task.status !== "completed";
          return true;
        })
        .map((task) => {
          const isOverdue =
            task.deadline &&
            task.status !== "completed" &&
            task.deadline.toDate().getTime() < Date.now();

          return (
            <div className="task-card" key={task.id}>
              <h3>📌 {task.title}</h3>

              {isOverdue && (
                <span className="overdue-badge">⚠ Overdue</span>
              )}

              <p>⏰ {task.deadline?.toDate().toDateString()}</p>

              <div className="task-actions">
                {task.status !== "completed" && (
                  <button onClick={() => markCompleted(task)}>
                    ✅ Mark Completed
                  </button>
                )}

                {isOverdue && (
                  <button onClick={() => rescheduleTask(task.id)}>
                    ✏️ Reschedule
                  </button>
                )}

                <button
                  className="delete-btn"
                  onClick={() => deleteTask(task.id)}
                >
                  🗑️
                </button>
              </div>
            </div>
          );
        })}

      {/* Chat */}
      {showChat && (
        <div className="chat-backdrop">
          <div className="chat-modal">
            <h3>🤖 StudySure Chat</h3>

            <div className="chat-bubble">
              <b>Question {step + 1}</b>
              <p>{questions[step]}</p>
            </div>

            <input
              className="chat-input"
              value={answers[step]}
              onChange={(e) => {
                const copy = [...answers];
                copy[step] = e.target.value;
                setAnswers(copy);
              }}
            />

            <div className="chat-actions">
              <button onClick={sendAnswer}>Send</button>
              <button className="secondary-btn" onClick={closeChat}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      <Modal
  open={modal.open}
  title="StudySure"
  message={modal.msg}
  onClose={() => setModal({ open: false, msg: "" })}
  onConfirm={
    aiMode === "manual"
      ? async () => {
          const streak = await getStreak();
          const { overdueTasks } = detectBehavior(tasks, streak);

          for (const task of overdueTasks) {
            const newDate = new Date();
            newDate.setDate(newDate.getDate() + 2);

            await updateDoc(doc(db, "tasks", task.id), {
              deadline: Timestamp.fromDate(newDate),
            });
          }

          setModal({
            open: true,
            msg: "✅ Overdue tasks rescheduled successfully",
          });

          window.location.reload();
        }
      : null
  }
/>

      {/* Toast */}
      {toast.show && <div className="toast">{toast.msg}</div>}
    </div>
  );
}

export default TaskList;