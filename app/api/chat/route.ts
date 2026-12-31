import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import {
  checkChatRateLimit,
  DIVYASHAKTI_CHAT_SYSTEM_INSTRUCTION,
  getClientIp,
  sanitizeText,
} from '@/lib/server/dsv2Backend';

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);
  if (!checkChatRateLimit(clientIp)) {
    return NextResponse.json(
      { ok: false, error: 'Too many messages. Please wait a moment and try again.' },
      { status: 429 },
    );
  }

  const rawBody = await req.json().catch(() => ({}));
  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;
  const message = sanitizeText(body.message, 600);
  if (!message) {
    return NextResponse.json({ ok: false, error: 'Please enter a message.' }, { status: 400 });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        error:
          'The quick chat assistant is temporarily unavailable. Please use our Contact page or WhatsApp enquiry for immediate assistance.',
      },
      { status: 503 },
    );
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const rawHistory = Array.isArray(body.history) ? body.history.slice(-6) : [];
    const historyText = rawHistory
      .filter((item): item is { role: unknown; text: unknown } =>
        Boolean(item && typeof item === 'object'),
      )
      .map((item) => {
        const roleLabel = item.role === 'assistant' ? 'Assistant' : 'Visitor';
        const text = sanitizeText(item.text, 500);
        return text ? `${roleLabel}: ${text}` : '';
      })
      .filter(Boolean)
      .join('\n');

    const promptInput = historyText
      ? `Previous conversation:\n${historyText}\n\nVisitor: ${message}`
      : message;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: promptInput,
      system_instruction: DIVYASHAKTI_CHAT_SYSTEM_INSTRUCTION,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Could not generate a response right now. Please try again or reach us through the Contact page.',
        },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true, reply });
  } catch (err) {
    console.error('[DivyaShakti Chat Error]:', err instanceof Error ? err.message : 'Unknown error');
    return NextResponse.json(
      {
        ok: false,
        error:
          'Unable to reach the assistant right now. Please try again shortly or use our Contact page.',
      },
      { status: 502 },
    );
  }
}
