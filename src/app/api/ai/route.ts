import { personalize } from "@/lib/personalization";
import { NextResponse } from "next/server";
import {
  buildSystemPrompt,
  generateLocalMentorResponse,
  PROFILE_SUGGESTIONS,
  type AiRequestPayload,
  type AiResponsePayload,
} from "@/lib/ai-mentor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/ai
 * Motor Híbrido:
 * 1) Se GEMINI_API_KEY estiver configurada no ambiente, usa Google Gemini (gemini-2.0-flash / gemini-1.5-flash).
 * 2) Se OPENAI_API_KEY estiver configurada, usa OpenAI (gpt-4o-mini).
 * 3) Caso contrário (ou em caso de falha de rede/timeout), usa o motor especialista local do FinPop.
 */
export async function POST(req: Request) {
  let payload: AiRequestPayload;
  try {
    payload = (await req.json()) as AiRequestPayload;
  } catch {
    return NextResponse.json({ error: "Payload JSON inválido" }, { status: 400 });
  }

  const profileId = payload.profileId || "regina";
  const suggestions = payload.diagnostic ? personalize(profileId,payload.diagnostic,payload.xp).suggestions : PROFILE_SUGGESTIONS[profileId] ?? PROFILE_SUGGESTIONS.regina;

  const userPrompt = buildUserPrompt(payload);
  const systemPrompt = buildSystemPrompt(payload);

  // 1) Tenta Google Gemini se GEMINI_API_KEY existir
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    try {
      const reply = await callGemini(geminiKey, systemPrompt, userPrompt, payload.history);
      if (reply) {
        const res: AiResponsePayload = {
          reply,
          suggestions: payload.mode === "chat" ? suggestions : [],
          provider: "gemini",
        };
        return NextResponse.json(res);
      }
    } catch {
      /* Fallback gracioso para o motor local */
    }
  }

  // 2) Tenta OpenAI se OPENAI_API_KEY existir
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) {
    try {
      const reply = await callOpenAI(openaiKey, systemPrompt, userPrompt, payload.history);
      if (reply) {
        const res: AiResponsePayload = {
          reply,
          suggestions: payload.mode === "chat" ? suggestions : [],
          provider: "openai",
        };
        return NextResponse.json(res);
      }
    } catch {
      /* Fallback gracioso para o motor local */
    }
  }

  // 3) Fallback Especialista Local (Zero configuração / Offline-Ready)
  const local = generateLocalMentorResponse(payload);
  return NextResponse.json(local);
}

function buildUserPrompt(payload: AiRequestPayload): string {
  if (payload.mode === "lesson_hint" && payload.lessonContext) {
    const c = payload.lessonContext;
    return [
      `Estou fazendo a lição "${c.lessonTitle}".`,
      c.context ? `Cenário: ${c.context}` : "",
      `Pergunta: ${c.prompt}`,
      c.statement ? `Afirmação: "${c.statement}"` : "",
      c.options?.length ? `Opções disponíveis: ${c.options.join(" | ")}` : "",
      "Me dê uma DICA socrática e curta (máximo 90 palavras) para eu raciocinar e acertar, SEM revelar diretamente qual opção marcar.",
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (payload.mode === "lesson_explain" && payload.lessonContext) {
    const c = payload.lessonContext;
    return [
      `Acabei de responder um exercício na lição "${c.lessonTitle}".`,
      `Pergunta: ${c.prompt}`,
      c.userResponseText ? `Minha resposta: ${c.userResponseText}` : "",
      `Resultado: ${c.verdict === "correct" ? "ACERTEI" : "ERREI"}`,
      c.correctAnswerText ? `Resposta correta: ${c.correctAnswerText}` : "",
      c.explanation ? `Explicação base: ${c.explanation}` : "",
      "Explique de forma personalizada para o meu Perfil Pop por que essa é a lógica correta e qual lição prática levo para a vida real (máximo 120 palavras).",
    ]
      .filter(Boolean)
      .join("\n");
  }

  return payload.message || "Me dê uma dica financeira para o meu perfil atual.";
}

async function callGemini(
  apiKey: string,
  systemInstruction: string,
  userPrompt: string,
  history?: { role: "user" | "assistant"; content: string }[],
): Promise<string | null> {
  const contents = [
    ...(history ?? []).slice(-6).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    { role: "user", parts: [{ text: userPrompt }] },
  ];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: { temperature: 0.6, maxOutputTokens: 450 },
        }),
      },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? null;
  } finally {
    clearTimeout(timeout);
  }
}

async function callOpenAI(
  apiKey: string,
  systemPrompt: string,
  userPrompt: string,
  history?: { role: "user" | "assistant"; content: string }[],
): Promise<string | null> {
  const messages = [
    { role: "system", content: systemPrompt },
    ...(history ?? []).slice(-6).map((m) => ({ role: m.role, content: m.content })),
    { role: "user", content: userPrompt },
  ];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages,
        temperature: 0.6,
        max_tokens: 450,
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    return data.choices?.[0]?.message?.content?.trim() ?? null;
  } finally {
    clearTimeout(timeout);
  }
}

