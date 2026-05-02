import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic();

// Barre chord patterns — chords that typically require a barre technique
const BARRE_CHORDS = [
  /\bF\b/, /\bF#\b/, /\bF#m\b/, /\bFm\b/,
  /\bBm\b/, /\bB\b/, /\bBb\b/, /\bBbm\b/,
  /\bC#\b/, /\bC#m\b/, /\bDb\b/, /\bDbm\b/,
  /\bD#\b/, /\bD#m\b/, /\bEb\b/, /\bEbm\b/,
  /\bG#\b/, /\bG#m\b/, /\bAb\b/, /\bAbm\b/,
  /\bA#\b/, /\bA#m\b/,
];

export function hasBarreChords(text: string): boolean {
  return BARRE_CHORDS.some((pattern) => pattern.test(text));
}

export async function POST(req: NextRequest) {
  const { songName, withCapo } = await req.json();

  if (!songName || typeof songName !== "string") {
    return NextResponse.json({ error: "שם שיר נדרש" }, { status: 400 });
  }

  const systemPrompt = `אתה מומחה לאקורדים של שירים ישראליים ולגיטרה.
כאשר מתבקש לתת אקורדים לשיר ישראלי:
1. ציין את האקורדים המרכזיים של השיר בפורמט ברור
2. הצג את האקורדים בסדר הופעתם בשיר עם הטקסט המתאים
3. השתמש בסימון סטנדרטי: Am, G, F, C, Em, D וכו'
4. אם אינך מכיר את השיר, ציין זאת בבירור

פורמט התשובה:
- שם השיר ואמן
- קצב/טונאליות (אם ידוע)
- אקורדים לפי חלקי השיר (הקדמה, בית, פזמון, גשר)
- רצף האקורדים עם מילות השיר

השתמש בסימון Am7, Gmaj7 וכו' כשצריך.`;

  const userMessage = withCapo
    ? `תן לי את האקורדים של השיר "${songName}" בגרסה קלה עם שימוש בקאפו.
חשוב:
- בחר מיקום קאפו שיאפשר שימוש באקורדים פתוחים וקלים (Am, G, Em, D, C, E, A)
- ציין את מיקום הקאפו (לדוגמה: קאפו על סריג 2)
- הסבר את ההמרה (לדוגמה: Am עם קאפו 2 = Bm)
- תן את האקורדים הקלים שיש לנגן עם הקאפו`
    : `תן לי את האקורדים של השיר "${songName}".
כלול:
- אקורדים לכל חלקי השיר
- רצף האקורדים עם המילים
- ציין בבירור אם יש אקורדי בר (F, Bm, C#m וכו')`;

  try {
    const response = await client.messages.create({
      model: "claude-opus-4-7",
      max_tokens: 2048,
      thinking: { type: "adaptive" },
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    const chordsText = textBlock?.type === "text" ? textBlock.text : "";

    const hasBarre = hasBarreChords(chordsText);

    return NextResponse.json({
      chords: chordsText,
      hasBarre,
      songName,
    });
  } catch (err) {
    console.error("Claude API error:", err);
    return NextResponse.json(
      { error: "שגיאה בקבלת האקורדים. נסה שוב." },
      { status: 500 }
    );
  }
}
