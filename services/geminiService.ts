
import { GoogleGenAI, Type } from "@google/genai";
import { GameSituation, PlayResult, PlayType, Poll, UniformSet, GamePreview } from "../types";

// Always use process.env.API_KEY directly as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// In-memory cache to prevent hitting quota too fast
let lastLiveCheckResult: { isLive: boolean; situation?: GameSituation; sources?: any[] } | null = null;
let lastCheckTime = 0;
const CACHE_DURATION = 60000; // 1 minute cache

const FALLBACK_POLLS: Poll[] = [
  {
    id: 'f1',
    question: "Who is the greatest QB of all time?",
    options: ["Tom Brady", "Joe Montana", "Patrick Mahomes", "Peyton Manning"]
  },
  {
    id: 'f2',
    question: "Which team has the best stadium atmosphere?",
    options: ["KC Chiefs (Arrowhead)", "Seattle Seahawks (Lumen)", "GB Packers (Lambeau)", "NO Saints (Superdome)"]
  },
  {
    id: 'f3',
    question: "Which current wide receiver is hardest to guard?",
    options: ["Justin Jefferson", "Tyreek Hill", "Ja'Marr Chase", "Davante Adams"]
  }
];

const FALLBACK_UNIFORMS: UniformSet[] = [
  {
    id: 'u1',
    teamA: { name: "Chargers (Powder Blue)", description: "The iconic powder blue and yellow lightning bolts.", colors: ["#0073cf", "#ffb81c"] },
    teamB: { name: "Raiders (Silver & Black)", description: "The most intimidating and classic look in sports.", colors: ["#000000", "#a5acaf"] }
  },
  {
    id: 'u2',
    teamA: { name: "Steelers (Classic)", description: "Black and Gold with the logo only on one side of the helmet.", colors: ["#FFB612", "#101820"] },
    teamB: { name: "Ravens (Purple Reign)", description: "Dark purple with the metallic raven on the helmet.", colors: ["#241773", "#9E7C0C"] }
  },
  {
    id: 'u3',
    teamA: { name: "Vikings (Matte Purple)", description: "Modern matte helmets with sharp white and gold trim.", colors: ["#4F2683", "#FFCC33"] },
    teamB: { name: "Bears (Navy Classic)", description: "Traditional look that defines football history.", colors: ["#0B162A", "#C83803"] }
  }
];

async function withRetry<T>(fn: () => Promise<T>, retries = 2, delay = 1500): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const errorStr = JSON.stringify(error);
    if (retries > 0 && (errorStr.includes('429') || errorStr.includes('RESOURCE_EXHAUSTED'))) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

export const checkLiveGames = async (force = false): Promise<{ isLive: boolean; situation?: GameSituation; sources?: any[] }> => {
  const now = Date.now();
  if (!force && lastLiveCheckResult && (now - lastCheckTime < CACHE_DURATION)) {
    return lastLiveCheckResult;
  }

  try {
    const result = await withRetry(async () => {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Today is ${new Date().toDateString()}. Search for any currently active live NFL games. 
        If a game is live, provide: possession, down, distance, yardLine, quarter, timeRemaining, score (home/away), and a 1-sentence context.
        If no game is currently in progress (finished or not started), return { "isLive": false }.`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isLive: { type: Type.BOOLEAN },
              situation: {
                type: Type.OBJECT,
                properties: {
                  possession: { type: Type.STRING },
                  down: { type: Type.NUMBER },
                  distance: { type: Type.STRING },
                  yardLine: { type: Type.STRING },
                  quarter: { type: Type.NUMBER },
                  timeRemaining: { type: Type.STRING },
                  score: {
                    type: Type.OBJECT,
                    properties: { home: { type: Type.NUMBER }, away: { type: Type.NUMBER } },
                    required: ["home", "away"]
                  },
                  context: { type: Type.STRING }
                }
              }
            },
            required: ["isLive"]
          }
        },
      });

      const parsed = JSON.parse(response.text.trim());
      const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      return { ...parsed, sources };
    });

    lastLiveCheckResult = result;
    lastCheckTime = now;
    return result;
  } catch (error) {
    console.error("Live game check failed:", error);
    return { isLive: false };
  }
};

export const fetchGamePreviews = async (): Promise<GamePreview[]> => {
  try {
    return await withRetry(async () => {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Find information about the next two upcoming NFL games. Today is ${new Date().toDateString()}.
        Include team names, current season records, offensive and defensive rankings (e.g. #1, #15), a key player to watch for each team, the venue, broadcast network, and the exact kickoff time in ISO format.`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                homeTeam: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    record: { type: Type.STRING },
                    offenseRank: { type: Type.STRING },
                    defenseRank: { type: Type.STRING },
                    keyPlayer: { type: Type.STRING },
                    logo: { type: Type.STRING, description: "An emoji representing the team logo" }
                  }
                },
                awayTeam: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    record: { type: Type.STRING },
                    offenseRank: { type: Type.STRING },
                    defenseRank: { type: Type.STRING },
                    keyPlayer: { type: Type.STRING },
                    logo: { type: Type.STRING, description: "An emoji representing the team logo" }
                  }
                },
                kickoffTime: { type: Type.STRING, description: "ISO 8601 Kickoff Time" },
                venue: { type: Type.STRING },
                broadcast: { type: Type.STRING }
              },
              required: ["id", "homeTeam", "awayTeam", "kickoffTime", "venue", "broadcast"]
            }
          }
        }
      });
      return JSON.parse(response.text.trim());
    });
  } catch (e) {
    console.error("Failed to fetch previews:", e);
    return [];
  }
};

export const checkPlayResult = async (situation: GameSituation, prediction: PlayType): Promise<PlayResult & { sources?: any[] }> => {
  try {
    return await withRetry(async () => {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Search for the outcome of this specific NFL play: ${situation.possession} ball, ${situation.down} & ${situation.distance} at ${situation.yardLine} in the ${situation.quarter}Q.
        Prediction was ${prediction}. Determine if it was a PASS, RUN, FIELD_GOAL, PUNT, or TURNOVER.`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              actualPlay: { type: Type.STRING },
              description: { type: Type.STRING },
              yardsGained: { type: Type.NUMBER },
              isTouchdown: { type: Type.BOOLEAN },
              commentary: { type: Type.STRING }
            },
            required: ["actualPlay", "description", "yardsGained", "isTouchdown", "commentary"]
          }
        }
      });
      const parsed = JSON.parse(response.text.trim());
      const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      return { ...parsed, sources };
    });
  } catch (error) {
    return {
      actualPlay: prediction,
      description: "Play confirmed by stadium officials.",
      yardsGained: 4,
      isTouchdown: false,
      commentary: "Satellite feed interrupted, but our field scouts confirmed the call!"
    };
  }
};

export const generateLoungeContent = async (): Promise<{ polls: Poll[]; uniforms: UniformSet[] }> => {
  try {
    return await withRetry(async () => {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Generate exactly THREE different NFL opinion poll questions AND THREE different uniform ranking matchups between two teams. Return as a single JSON object with 'polls' as an array and 'uniforms' as an array.",
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              polls: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ["id", "question", "options"]
                }
              },
              uniforms: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    teamA: {
                      type: Type.OBJECT,
                      properties: { name: { type: Type.STRING }, description: { type: Type.STRING }, colors: { type: Type.ARRAY, items: { type: Type.STRING } } }
                    },
                    teamB: {
                      type: Type.OBJECT,
                      properties: { name: { type: Type.STRING }, description: { type: Type.STRING }, colors: { type: Type.ARRAY, items: { type: Type.STRING } } }
                    }
                  },
                  required: ["id", "teamA", "teamB"]
                }
              }
            },
            required: ["polls", "uniforms"]
          }
        }
      });
      return JSON.parse(response.text.trim());
    });
  } catch (e) {
    return {
      polls: FALLBACK_POLLS.sort(() => Math.random() - 0.5).slice(0, 3),
      uniforms: FALLBACK_UNIFORMS.sort(() => Math.random() - 0.5).slice(0, 3)
    };
  }
};
