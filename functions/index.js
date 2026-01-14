const functions = require("firebase-functions");
const admin = require("firebase-admin");
const sgMail = require("@sendgrid/mail");

admin.initializeApp();
const db = admin.firestore();

// SendGrid API key from Firebase config
sgMail.setApiKey(functions.config().sendgrid.key);

// ⏰ Runs every 60 minutes
exports.sendTaskReminders = functions.pubsub
  .schedule("every 60 minutes")
  .onRun(async () => {
    const now = new Date();

    const usersSnap = await db.collection("users").get();

    for (const userDoc of usersSnap.docs) {
      const user = userDoc.data();
      const email = user.email;
      if (!email) continue;

      const tasksSnap = await db
        .collection("tasks")
        .where("userId", "==", userDoc.id)
        .get();

      for (const taskDoc of tasksSnap.docs) {
        const task = taskDoc.data();
        if (task.status === "completed" || !task.deadline) continue;

        const deadline = task.deadline.toDate();
        const diffHours = (deadline - now) / (1000 * 60 * 60);

        let subject = "";
        let text = "";

        // ⏰ 3 hours before deadline
        if (diffHours > 0 && diffHours <= 3) {
          subject = "⏰ Task Reminder – StudySure AI";
          text = `Your task "${task.title}" is due in less than 3 hours.`;
        }

        // 🚨 Overdue
        if (diffHours < 0) {
          subject = "🚨 Overdue Task – StudySure AI";
          text = `Your task "${task.title}" is overdue. Please reschedule.`;
        }

        if (subject) {
          await sgMail.send({
            to: email,
            from: "studysure.ai@gmail.com",
            subject,
            text
          });
        }
      }
    }

    return null;
  });
