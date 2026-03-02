/**
 * Asset generator for FinStack lesson cards.
 * Uses Gemini 2.5 Flash image generation directly.
 * Run: node tools/generate-assets.mjs
 */

import { GoogleGenAI } from "@google/genai";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, "../assets/images/lessons/c1-1");

const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
  console.error("❌ Set GEMINI_API_KEY env var before running.");
  process.exit(1);
}

const genAI = new GoogleGenAI({ apiKey: API_KEY });

// ── Style anchor (prepended to every prompt for consistency) ──────────────
const STYLE =
  "Flat cartoon illustration, warm cream/beige background (#F5F0E8), " +
  "cute round pink piggy bank mascot character with big expressive eyes and small snout, " +
  "simple clean lines, soft shading, no text or labels, wide landscape format (16:9), " +
  "financial education app illustration style, pastel accent colors, " +
  "consistent character design across all images.";

// ── Cards for course c1-1 ─────────────────────────────────────────────────
const CARDS = [
  {
    id: "c1",
    prompt: `${STYLE} Scene: the pink piggy bank mascot is a farmer holding a basket of vegetables,
    trying to trade with a fisherman piggy who holds a fish. Both look uncertain and confused.
    Market stall background with produce. Represents barter (troc) — the problem of double coincidence of needs.`,
  },
  {
    id: "c1-fact",
    prompt: `${STYLE} Fun fact card style (slightly warmer amber tint on background).
    Scene: the pink piggy mascot dressed as an Inca warrior with a colorful tunic and headdress,
    surrounded by terraced fields and stone temples. No coins visible — only food, textiles and llamas.
    Represents the Inca empire running without money.`,
  },
  {
    id: "c2",
    prompt: `${STYLE} Scene: the pink piggy mascot stands at a market stall surrounded by
    early commodity monies — shells, salt bags, cacao beans, strings of beads, grain.
    Piggy looks happy and confident. Ancient marketplace setting with other animal traders.`,
  },
  {
    id: "c2-fact",
    prompt: `${STYLE} Fun fact card style (slightly warmer amber tint on background).
    Scene: the pink piggy mascot on a tropical island (Yap, Micronesia) standing next to
    a massive circular stone disc (Rai stone) that is as tall as the pig. Pig looks amazed,
    pointing at the stone. Palm trees and ocean in background.`,
  },
  {
    id: "c3",
    prompt: `${STYLE} Scene: the pink piggy mascot dressed as an ancient Lydian craftsman
    (circa 600 BC, Turkey) at a forge/anvil, hammering the first gold and silver coins.
    Shiny electrum coins scattered around. Ancient workshop setting with columns.
    Pig looks proud and accomplished.`,
  },
  {
    id: "c4",
    prompt: `${STYLE} Scene: the pink piggy mascot at a classic European bank counter (1661 Sweden era).
    Pig deposits a heavy bag of gold coins on the counter; a banker pig behind the counter
    hands back a paper banknote. The pig looks relieved — no more heavy gold to carry.
    Ornate bank interior with marble columns.`,
  },
  {
    id: "c4-fact",
    prompt: `${STYLE} Fun fact card style (slightly warmer amber tint on background).
    Scene: the pink piggy mascot dressed as Marco Polo in explorer clothes,
    holding a Chinese paper banknote and looking completely astonished with wide eyes and open mouth.
    Great Wall of China or Chinese pagoda in background. Represents Marco Polo's amazement at paper money.`,
  },
  {
    id: "c5",
    prompt: `${STYLE} Scene: the pink piggy mascot standing on top of a large bank vault door,
    proudly holding a paper banknote in one hand. Through the open vault, stacks of gold bars are visible.
    A golden chain connects the banknote to the gold bars, symbolising the gold standard.
    Pig looks confident and secure.`,
  },
  {
    id: "c6",
    prompt: `${STYLE} Scene: the pink piggy mascot watching a TV showing a presidential podium (Nixon, 1971).
    The pig holds a dollar bill; in the air above, the golden chain connecting the bill to a gold bar
    is visibly breaking/snapping. Pig looks surprised. Calendar on wall shows 1971.`,
  },
  {
    id: "c6-fact",
    prompt: `${STYLE} Fun fact card style (slightly warmer amber tint on background).
    Scene: the pink piggy mascot holding a large 500 euro banknote in one hand
    and a tiny price tag showing "0,12€" in the other hand. Pig winks knowingly.
    Simple clean background with a small printing press visible.`,
  },
  {
    id: "c7",
    prompt: `${STYLE} Scene: the pink piggy mascot in the center, surrounded by three visual symbols:
    (1) left side — pig exchanging a coin for a baguette (moyen d'échange),
    (2) top — a price tag showing "1,20€" next to a baguette and "1200€" next to a phone (unité de compte),
    (3) right side — pig putting coins into a piggy bank jar (réserve de valeur).
    Clean infographic-style layout.`,
  },
  {
    id: "c8",
    prompt: `${STYLE} Scene: the pink piggy mascot sitting at a laptop computer.
    The screen shows banking numbers and digital transfers. Around the pig, floating numbers
    and digital currency symbols fill the air. A small pile of physical coins/notes in corner
    labeled "10%" while digital symbols fill 90% of the scene. Pig wears glasses, looks techy.`,
  },
  {
    id: "c8-fact",
    prompt: `${STYLE} Fun fact card style (slightly warmer amber tint on background).
    Scene: the pink piggy mascot in Sweden (Swedish flag visible) trying to pay with cash at a shop counter.
    The shopkeeper pig holds up a "NO CASH" sign and points to a card payment terminal.
    First pig looks surprised but the scene is friendly/humorous.`,
  },
  {
    id: "c9",
    prompt: `${STYLE} Scene: the pink piggy mascot wearing a graduation cap, proudly holding a large
    Euro (€) flag. Behind the pig, a stylised European skyline shows the Eiffel Tower, Cologne Cathedral,
    and the European Central Bank building. Stars from the EU flag circle around.
    Pig looks proud and celebratory.`,
  },
  {
    id: "c10",
    prompt: `${STYLE} Scene: the pink piggy mascot holding an unrolled scroll/timeline showing
    the evolution of money: small icons in sequence — two pigs bartering → shells → gold coin →
    paper banknote → smartphone/digital. Pig points at the timeline proudly.
    This is the summary/recap card, pig wears a graduation cap.`,
  },
];

async function generateImage(card, index) {
  console.log(`\n[${index + 1}/${CARDS.length}] Generating: ${card.id}…`);

  const response = await genAI.models.generateContent({
    model: "gemini-2.5-flash-preview-05-20",
    contents: card.prompt,
    config: {
      responseModalities: ["TEXT", "IMAGE"],
    },
  });

  const parts = response.candidates?.[0]?.content?.parts ?? [];
  let saved = false;

  for (const part of parts) {
    if (part.inlineData?.data) {
      const buffer = Buffer.from(part.inlineData.data, "base64");
      const filePath = path.join(OUT_DIR, `${card.id}.png`);
      await fs.writeFile(filePath, buffer);
      console.log(`  ✅ Saved → assets/images/lessons/c1-1/${card.id}.png`);
      saved = true;
      break;
    }
  }

  if (!saved) {
    const textParts = parts.filter((p) => p.text).map((p) => p.text).join(" ");
    console.warn(`  ⚠️  No image in response for ${card.id}. Text: ${textParts.slice(0, 120)}`);
  }

  // Respect rate limits — wait 4s between requests
  await new Promise((r) => setTimeout(r, 4000));
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  console.log(`🎨 Generating ${CARDS.length} illustrations for course c1-1…`);
  console.log(`📁 Output: assets/images/lessons/c1-1/\n`);

  // Generate one at a time to stay within rate limits and save credits
  for (let i = 0; i < CARDS.length; i++) {
    try {
      await generateImage(CARDS[i], i);
    } catch (err) {
      console.error(`  ❌ Failed ${CARDS[i].id}: ${err.message}`);
      // Continue with next card
    }
  }

  console.log("\n🏁 Done! Check assets/images/lessons/c1-1/");
}

main();
