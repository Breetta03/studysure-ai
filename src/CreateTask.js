import { useState } from "react";
import { db } from "./firebase";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { getAuth } from "firebase/auth";

function CreateTask() {
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [topics, setTopics] = useState("");

  const user = getAuth().currentUser;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title || !deadline) {
      alert("Please fill all required fields");
      return;
    }

    if (!user) {
      alert("Please login first");
      return;
    }

    try {
      await addDoc(collection(db, "tasks"), {
        title,
        topics,
        email: user.email,
        deadline: Timestamp.fromDate(new Date(deadline)),
        createdAt: Timestamp.now(),
        completed: false,
        status: "pending",
        streak: 0,
        lastCompletedDate: null,
      });

      
      setTitle("");
      setDeadline("");
      setTopics("");
      
    } catch (err) {
      alert("Error saving task ❌");
    }
  };

  return (
    <div className="create-task-card">
      <div className="create-task-header">
        <h2 className="floating">✨ Create New Task</h2>
        <p>Plan it. Study it. Complete it 🚀</p>
      </div>

      <form onSubmit={handleSubmit} className="create-task-form">
        {/* Task Title */}
        <div className="field">
          <label>Task Title *</label>
          <input
            type="text"
            value={title}
            placeholder="e.g. Learn Python Loops"
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* Deadline */}
        <div className="field">
          <label>Deadline *</label>
          <input
            type="date"
            value={deadline}
            min={new Date().toISOString().split("T")[0]}
            onChange={(e) => setDeadline(e.target.value)}
          />
        </div>

        {/* Topics */}
        <div className="field">
          <label>Topics Covered</label>
          <textarea
            value={topics}
            placeholder="for loop, while loop, break, continue..."
            rows="4"
            onChange={(e) => setTopics(e.target.value)}
          />
        </div>

        <button className="primary-btn">🚀 Save Task</button>
      </form>
    </div>
  );
}

export default CreateTask;
