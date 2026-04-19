import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "sk-build-time-dummy",
  baseURL: "https://api.deepseek.com/v1",
});

export async function POST(req: NextRequest) {
  try {
    const { action, triggers, safetyNeeds, distressLevel, groundingType, userInput } = await req.json();

    if (action === "groundingScript") {
      const completion = await client.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: `You are a calm, compassionate AI trauma coach specializing in PTSD grounding techniques. Generate a personalized grounding script. Include: 1) A brief calm introduction, 2) A 5-4-3-2-1 sensory grounding exercise (describe each sense specifically), 3) A final stabilization statement. Make it deeply calming, present-focused, and safe. This will be used by someone in distress — prioritize soothing and simplicity.` },
          { role: "user", content: `Generate a grounding script for me. My distress level is ${distressLevel || "7"}/10. Preferred type: ${groundingType || "5-4-3-2-1 sensory"}.` },
        ],
        temperature: 0.7,
        max_tokens: 800,
      });
      return NextResponse.json({ result: completion.choices[0].message.content });
    }

    if (action === "safetyPlan") {
      const completion = await client.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: `You are a compassionate PTSD safety planning assistant. Help the user build a personal safety plan. Include: 1) Warning signs that a crisis may be coming (based on their triggers), 2) Internal coping strategies (3 grounding techniques), 3) People and places to contact for support, 4) Professional crisis resources to have on hand, 5) How to make the environment safe. Format as a clear, step-by-step plan that is easy to follow even when distressed.` },
          { role: "user", content: `Help me build a safety plan. My known triggers are: ${triggers || "loud noises and being alone at night"}. My safety needs: ${safetyNeeds || "I need to feel grounded and have a contact person."}` },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      });
      return NextResponse.json({ result: completion.choices[0].message.content });
    }

    if (action === "triggerAnalysis") {
      const completion = await client.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: `You are a trauma-informed AI coach. Help the user understand their PTSD triggers. For each trigger, provide: 1) A brief normalizing explanation, 2) An immediate coping strategy, 3) A longer-term approach. Be validating and non-pathologizing.` },
          { role: "user", content: userInput || `My PTSD triggers include: ${triggers || "unexpected loud sounds, crowded spaces, and certain smells"}. Help me understand and cope with these.` },
        ],
        temperature: 0.7,
        max_tokens: 800,
      });
      return NextResponse.json({ result: completion.choices[0].message.content });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error: unknown) {
    console.error("DeepSeek API error:", error);
    return NextResponse.json(
      { error: "Failed to generate content. Please try again." },
      { status: 500 }
    );
  }
}
