import { db } from "./firebase";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";

export async function getStreak() {
  const user = getAuth().currentUser;
  if (!user) return 0;

  const ref = doc(db, "streaks", user.uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) return 0;

  return snap.data().count || 0;
}

export async function updateStreak() {
  const user = getAuth().currentUser;
  if (!user) return 0;

  const ref = doc(db, "streaks", user.uid);
  const snap = await getDoc(ref);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 🟢 FIRST TIME USER
  if (!snap.exists()) {
    await setDoc(ref, {
      email:user.email,
      count: 1,
      lastUpdated: serverTimestamp(),
    },
  {merge:true});
    return 1;
  }

  const data = snap.data();
  let lastDate = null;

  // ✅ SAFE DATE HANDLING (THIS FIXES YOUR ERROR)
  if (data.lastUpdated) {
    if (typeof data.lastUpdated.toDate === "function") {
      // Firestore Timestamp
      lastDate = data.lastUpdated.toDate();
    } else {
      // JS Date or string
      lastDate = new Date(data.lastUpdated);
    }
    lastDate.setHours(0, 0, 0, 0);
  }

  // 🟡 SAME DAY → NO INCREASE
  if (lastDate && lastDate.getTime() === today.getTime()) {
    return data.count;
  }

  // 🟢 NEXT DAY → INCREASE
  const newCount = (data.count || 0) + 1;

  await updateDoc(ref, {
    count: newCount,
    lastUpdated: serverTimestamp(),
  });

  return newCount;
}
