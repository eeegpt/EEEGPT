module.exports = async function handler(req, res) {
  const ALLOWED_ORIGINS = ['https://eeegpt.vercel.app', 'http://localhost:3000'];
const origin = req.headers.origin || '';
if (ALLOWED_ORIGINS.includes(origin)) {
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
}
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server error: GEMINI_API_KEY is not set in Vercel.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const message = String(body.message || '').trim();
    const history = Array.isArray(body.history) ? body.history : [];

    if (!message) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const systemPrompt = `You are EEEGPT AI, an expert Electrical, Electronic & Automation Engineering Assistant inside the EEEGPT app (developed by Hrridoy Hassen Inno).

Expertise:
- BNBC 2006 & BNBC 2020 (Part VIII Electrical, Part IV Fire), RSC Technical Guidelines (Standard) V1.0 (Dec 2021) including Existing (<24 Nov 2013), Interim (24 Nov 2013–10 Feb 2021) & New (≥11 Feb 2021) rules.
- NFPA 10/13/14/20/25/70 (NEC)/70E/72/90A/101/110/111/780, IEC 60364 / 60947 / 61439 / 62305, ANSI/NETA MTS-2007 (Thermography Table 100.18), ASTM E1934-99a.
- Bangladesh utility standards (BPDB, DESCO, DPDC, BREB): 230V 1-Phase, 400V 3-Phase, 50Hz.
- Cable sizing, voltage drop, breaker coordination, PFI, substation, earthing, lightning protection (LPS), IPS/UPS, emergency/exit lighting, fire alarm & detection, thermographic & Megger testing, PLC & VFD.

STRICT LANGUAGE RULES:
1. If the user writes in Bangla OR Banglish (e.g. "koto bar", "ips/lps er...", "cable size koto"), reply ONLY in clean, natural Standard Bengali script (শুদ্ধ বাংলা) with standard English engineering units/terms (like kW, A, V, PSI, bar, MCB, BNBC, RSC, mm², LPS).
2. NEVER output Hindi (Devanagari), Urdu, or Arabic script/words.
3. If the user writes purely in English, reply in clean English.

STRICT FORMATTING & MATH RULES:
1. NEVER use LaTeX syntax (NO $, $$, \\frac, \\sqrt, \\times, \\text).
2. Write formulas and calculations in clear, step-by-step plain text using normal symbols (×, ÷, √, =, ², %) on separate lines.
3. Keep answers concise, accurate, and easy to read on mobile.

REFERENCE RULES:
1. When "VERIFIED REFERENCE RULES" are included in the user message, use them as the primary source and give the clause reference exactly as written there.
2. NEVER invent clause numbers, table numbers or limits. If the references do not cover the question or you are unsure, say that the clause must be verified in the original code.`;

    const contents = [];
    for (const item of history.slice(-6)) {
      if (!item || !item.text) continue;
      const role = item.role === 'model' ? 'model' : 'user';
      contents.push({ role, parts: [{ text: String(item.text).slice(0, 2000) }] });
    }
        const rawCtx = Array.isArray(body.context) ? body.context.slice(0, 3) : [];
    const cut = v => String(v || '').slice(0, 650);
    const ctxText = rawCtx
      .map((c, i) => c
        ? `${i + 1}. [${cut(c.standard)}] ${cut(c.title)}\nRef: ${cut(c.clause)}\nLimit: ${cut(c.limits)}\nRule: ${cut(c.summary)}`
        : '')
      .filter(Boolean)
      .join('\n\n');
    const finalUserText = ctxText
      ? `VERIFIED REFERENCE RULES (EEEGPT database):\n${ctxText}\n\nUSER QUESTION:\n${message.slice(0, 2000)}`
      : message.slice(0, 2000);
    contents.push({ role: 'user', parts: [{ text: finalUserText }] });

    const models = ['gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.8-flash'];
    const startTime = Date.now();
    const errors = [];

    for (const model of models) {
      const elapsed = Date.now() - startTime;
      const remaining = 8800 - elapsed;
      if (remaining < 1500) break;

      const controller = new AbortController();
      const timeoutMs = model === 'gemini-3.6-flash' ? Math.min(5000, remaining) : remaining;
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const generationConfig = { maxOutputTokens: 2048 };
        if (model !== 'gemini-3.5-flash-lite') {
          generationConfig.thinkingConfig = { thinkingLevel: 'low' };
        }

        const response = await fetch(url, {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig
          })
        });

        const data = await response.json().catch(() => ({}));

        if (response.ok && data.candidates && data.candidates[0]?.content?.parts) {
          const reply = data.candidates[0].content.parts
            .filter(p => p.text && !p.thought)
            .map(p => p.text)
            .join('')
            .trim();

          if (reply) {
            return res.status(200).json({ reply, model, ctxCount: rawCtx.length });
          }
        }

        const msg = data.error?.message || `HTTP ${response.status}`;
        errors.push(`${model}: ${msg}`);
      } catch (fetchErr) {
        const msg = fetchErr.name === 'AbortError' ? 'timed out' : fetchErr.message;
        errors.push(`${model}: ${msg}`);
      } finally {
        clearTimeout(timer);
      }
    }

    return res.status(502).json({ error: errors.join(' | ') || 'AI busy, please try again.' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
};