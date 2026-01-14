const GEMINI_API_KEY = "AIzaSyAwx2ExpVMOBjwSUgKBPKzkTqUCQb7NTfk";
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
  GEMINI_API_KEY;

export async function generateRoutineSuggestion(signals) {
  const prompt = `
User is struggling with task completion.

Behavior signals:
${signals.join(", ")}

Suggest:
- Reduced workload
- Better timing
- Simpler routine

Respond in 3 short bullet points.
`;

  const res = await fetch(GEMINI_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }]
    })
  });

  const data = await res.json();
  return (
    data.candidates?.[0]?.content?.parts?.[0]?.text ||
    "No suggestion available."
  );
}
