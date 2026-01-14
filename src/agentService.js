import { db } from "./firebase";
import {
  collection,
  getDocs,
  updateDoc,
  doc,
  Timestamp,
  getDoc,
  setDoc,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";

/* =========================================================
   🧠 AI BEHAVIOR DETECTION (EXISTING LOGIC)
========================================================= */
export function detectBehavior(tasks, streak) {
  const signals = [];
  const overdueTasks = []; // ✅ DECLARED FIRST

  const now = new Date().getTime();

  tasks.forEach((task) => {
    if (!task.deadline) return;
    if (task.status === "completed") return;

    const deadlineTime = task.deadline.toDate().getTime();

    // ✅ OVERDUE CHECK (FIXED)
    if (deadlineTime < now) {
      overdueTasks.push(task);
    }
  });

  // 🔔 Generate signals ONLY AFTER overdueTasks exists
  if (overdueTasks.length > 0) {
    signals.push(
      `⚠️ You have ${overdueTasks.length} overdue task(s). Immediate rescheduling is recommended.`
    );
  }

  // (keep your other signal logic here if any)

  return {
    signals,
    overdueTasks,
  };
}

/* =========================================================
   🔁 AUTO RESCHEDULE (EXISTING LOGIC)
========================================================= */

export async function autoReschedule(tasks) {
  for (let task of tasks) {
    const newDate = new Date();
    newDate.setDate(newDate.getDate() + 2);

    await updateDoc(doc(db, "tasks", task.id), {
      deadline: Timestamp.fromDate(newDate),
    });
  }
}

/* =========================================================
   🧠 AI MEMORY (NEW – FIXES REPEATED POPUPS)
========================================================= */

export async function markAgentHandled() {
  const user = getAuth().currentUser;
  if (!user) return;

  await setDoc(doc(db, "agentStatus", user.uid), {
    acknowledged: true,
    lastRun: Timestamp.now(),
  });
}

export async function hasAgentRun() {
  const user = getAuth().currentUser;
  if (!user) return false;

  const snap = await getDoc(doc(db, "agentStatus", user.uid));
  return snap.exists() && snap.data().acknowledged === true;
}
