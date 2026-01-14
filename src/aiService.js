const GEMINI_API_KEY = "AIzaSyBSblmGwpIur1ECyNkBktOj7dVikNUduHU";
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
  GEMINI_API_KEY;

// 🔹 Generate exactly 2 questions
export async function generateQuestions(topics) {
  const prompt = `
Generate exactly 2 short study questions.

Topic:
${topics}

Rules:
- Return ONLY questions
- No explanations
- Numbered 1 and 2
`;

  const res = await fetch(GEMINI_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  });

  const data = await res.json();
  const text =
    data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

  return text
    .split("\n")
    .map((q) => q.replace(/^\d+\.\s*/, "").trim())
    .filter(Boolean)
    .slice(0, 2);
}

// 🔹 STRICT evaluation (FIXED LOGIC)
export async function evaluateAnswers(questions, answers) {
  const prompt = `
You are a strict evaluator.

Questions:
${questions.map((q, i) => `${i + 1}. ${q}`).join("\n")}

User Answers:
${answers.map((a, i) => `${i + 1}. ${a}`).join("\n")}

Rules:
-  If BOTH answers show clear understanding → reply PASS
- If ANY answer is wrong → reply FAIL
- Reply with ONLY ONE WORD: PASS or FAIL
`;

  const res = await fetch(GEMINI_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  });

  const data = await res.json();
  const verdict =
    data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

  console.log("Gemini verdict:", verdict);

  // ✅ IMPORTANT FIX
  return verdict.toUpperCase().includes("PASS");
}
