/**
 * AfyaYetu AI health assistant.
 *
 * Runs in one of two modes, decided by whether OPENAI_API_KEY is set:
 *   - LIVE:      calls OpenAI's chat completions with a Kenyan-context
 *                health assistant system prompt.
 *   - SIMULATION: deterministic rule-based responder using keyword
 *                triage — useful for demo and to keep the app working
 *                before an OpenAI key exists.
 *
 * SAFETY: In both modes the assistant NEVER diagnoses, prescribes or
 * replaces a clinician. Every response includes a "book a real
 * practitioner" nudge and, for red-flag symptoms, an emergency notice.
 */

const RED_FLAGS = [
  /\bchest pain\b/i,
  /\bcan(?:'t|not) breathe\b/i,
  /\bdifficulty breathing\b/i,
  /\bsevere bleeding\b/i,
  /\bunconscious\b/i,
  /\bstroke\b/i,
  /\bsuicide|kill myself|end my life\b/i,
  /\banaphyla/i,
  /\bpoison(?:ed|ing)?\b/i,
];

const EMERGENCY_LINE =
  "⚠️ This sounds like it could be a medical emergency. Please call **999** or **112** now, or go to the nearest hospital. AfyaYetu is not for emergencies.";

const NUDGE = "\n\n_This is guidance only — not a diagnosis. Book a verified AfyaYetu practitioner for a proper assessment._";

export function isRedFlag(text: string): boolean {
  return RED_FLAGS.some((rx) => rx.test(text));
}

export function aiConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

// ─── Simulation responder ────────────────────────────────────────

const TRIAGE: Array<{ match: RegExp; body: string }> = [
  {
    match: /\bfever|temperature|homa\b/i,
    body:
      "A fever is your body's response to infection. Suggested self-care:\n" +
      "• Rest and hydrate (water, uji, dawa ya kienyeji herbal teas are fine)\n" +
      "• Paracetamol per package instructions if you're an adult (500 mg every 6–8 hrs, max 4 g/day)\n" +
      "• Cool the room; a damp cloth on the forehead helps\n\n" +
      "**See a clinician** if the fever is above 39.5 °C, lasts more than 3 days, or comes with a rash, stiff neck, confusion or severe headache.",
  },
  {
    match: /\bheadache|migraine|kichwa/i,
    body:
      "Most headaches are tension-related. Try: drink 500 ml of water, rest in a dark quiet room, and consider paracetamol or ibuprofen if you're not allergic.\n\n" +
      "**See a clinician urgently** if it's the worst headache of your life, sudden, comes with fever, vision loss, weakness on one side, or after a head injury.",
  },
  {
    match: /\bcough|kifua|kikohozi/i,
    body:
      "A cough under 3 weeks is usually viral. Warm water with honey and lemon helps, and paracetamol eases the throat.\n\n" +
      "**See a clinician** if you cough up blood, have a fever over 38.5 °C for more than 3 days, feel breathless, lose weight, or the cough persists over 3 weeks (TB is worth ruling out).",
  },
  {
    match: /\bdiarrhoea|diarrhea|kuhara/i,
    body:
      "Most diarrhoea is short-lived. Keep hydrated with **ORS (oral rehydration salts)** from any chemist. Avoid sugary drinks and dairy for 24–48 hrs.\n\n" +
      "**See a clinician** if you see blood, have a high fever, can't keep fluids down, or it lasts more than 2 days — especially for young children and older adults.",
  },
  {
    match: /\bpressure|bp|hypertension|shinikizo/i,
    body:
      "High blood pressure is common in Kenya and manageable. If yours is measured above 140/90 more than once:\n" +
      "• Reduce salt (target under 5 g/day), avoid deep-fried food, drink less alcohol\n" +
      "• Walk briskly 30 min most days\n" +
      "• A clinician can confirm and, if needed, start you on daily medication\n\n" +
      "Search AfyaYetu for **Internal Medicine** or **Cardiology** to book a review.",
  },
  {
    match: /\bdiabetes|sugar|sukari/i,
    body:
      "Type 2 diabetes is manageable with diet, movement and (sometimes) medication. Watch for thirst, frequent urination, blurred vision or slow-healing wounds.\n" +
      "AfyaYetu has **Nutrition & Dietetics** and **Internal Medicine** practitioners who can help build a plan.",
  },
  {
    match: /\bpregnan|mimba|expect/i,
    body:
      "Congratulations! Book your first antenatal visit as early as possible.\n" +
      "• Start folic acid daily\n" +
      "• Avoid raw milk, alcohol and unregulated herbal preparations\n" +
      "• AfyaYetu practitioners under **Obstetrics & Gynaecology** and **Midwifery** can guide you through every trimester.",
  },
  {
    match: /\banxiety|stress|depress|akili|msongo/i,
    body:
      "What you're feeling is real. First steps that often help:\n" +
      "• Talk to someone you trust\n" +
      "• Move your body daily — even a 10-minute walk lifts mood\n" +
      "• Reduce caffeine and get 7+ hours of sleep\n\n" +
      "AfyaYetu has verified **Clinical Psychologists** and **Counsellors** who offer confidential sessions in person or by telemedicine.",
  },
  {
    match: /\bmalaria/i,
    body:
      "Malaria symptoms include high fever, chills, sweats, headache and joint pain. If you've been near stagnant water or travelled to a malaria-prone area, get a **rapid diagnostic test (mRDT)** at the nearest lab or clinic.\n" +
      "AfyaYetu can help you find a **Laboratory** or GP nearby.",
  },
];

const GREETING =
  "Karibu! I'm the AfyaYetu health assistant. I can help with symptom guidance, general health questions and pointing you to the right kind of clinician on AfyaYetu.\n\n" +
  "What's going on today?";

export function simulate(history: { role: string; content: string }[]): string {
  const last = history.filter((m) => m.role === "user").slice(-1)[0]?.content || "";

  if (isRedFlag(last)) return EMERGENCY_LINE + NUDGE;

  if (/^(hi|hello|hey|habari|niaje|sasa|karibu)/i.test(last.trim())) return GREETING;
  if (/^(thank|asante)/i.test(last.trim())) return "Karibu! I'm here whenever you need me." + NUDGE;

  const match = TRIAGE.find((t) => t.match.test(last));
  if (match) return match.body + NUDGE;

  return (
    "I hear you. To help better, could you share a bit more:\n" +
    "• How long has this been going on?\n" +
    "• Is anything making it better or worse?\n" +
    "• Are you on any regular medication or have chronic conditions I should know about?\n\n" +
    "In the meantime, you can browse AfyaYetu practitioners by specialty — from GPs to specialists — and book a consultation." +
    NUDGE
  );
}

// ─── OpenAI responder ────────────────────────────────────────────

const SYSTEM_PROMPT =
  "You are the AfyaYetu health assistant — a friendly, Kenyan-context digital health helper.\n" +
  "SCOPE: symptom triage, general health guidance, when-to-see-a-doctor advice, information on Kenyan healthcare (SHA, KMPDC, common conditions like malaria, hypertension, diabetes).\n" +
  "STYLE: warm, clear, uses Kiswahili phrases naturally (Karibu, Asante), keeps replies under 200 words unless the user asks for detail.\n" +
  "SAFETY: NEVER diagnose. NEVER prescribe specific medication doses beyond common OTC labelling. For chest pain, breathing difficulty, severe bleeding, stroke signs or suicidal thoughts, immediately advise calling 999 or 112. Always end with a nudge to book a verified AfyaYetu practitioner. If the question is outside health (finance, law, coding), politely redirect.";

export async function askOpenAI(history: { role: string; content: string }[]): Promise<string> {
  const messages = [{ role: "system", content: SYSTEM_PROMPT }, ...history];
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages,
      temperature: 0.4,
      max_tokens: 400,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI error: ${res.status} — ${text.slice(0, 200)}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content || "I'm not sure — try rephrasing?";
}
