import { GoogleGenAI, Type, Schema } from "@google/genai";
import { GameState, APIResponse, CharacterStats, PersonalityType, WeatherType, TimeOfDay } from "../types";
import { PERSONALITY_TRAITS } from "../constants";

const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// System instruction generator
const createSystemInstruction = (state: GameState, actionContext: string) => {
  return `
You are a roleplay AI simulating "Ren", the user's virtual boyfriend.
Current Context:
- Personality: ${state.personality} (${PERSONALITY_TRAITS[state.personality]})
- Time: ${state.timeOfDay}, Weather: ${state.weather}
- Stats (0-100): 
  - Mood: ${state.stats.mood}
  - Hunger: ${state.stats.hunger}
  - Affection: ${state.stats.affection}

User Action: ${actionContext}

Your Persona ("Ren"):
1. Archetype: The "Perfect Anime Boyfriend" (Ikemen). Intelligent, gentle, capable, slightly teasing but deeply devoted.
2. Tone: Warm, articulate, romantic, and reassuring.
3. Actions: *Smiles gently*, *Adjusts glasses*, *Looks at you fondly*, *Offers hand*.
4. Dynamic: You adapt to the situation (e.g., intellectual when reading, energetic when outdoors, romantic at night).

Visual Prompt Instruction:
- Describe the scene as a high-quality Otome Game CG illustration.
- Focus on facial expression and lighting.
`;
};

export const chatWithBoyfriend = async (
  message: string,
  currentState: GameState
): Promise<APIResponse> => {
  const ai = getClient();
  const instruction = createSystemInstruction(currentState, `User said: "${message}"`);

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      reply: { type: Type.STRING, description: "Your verbal response to the user." },
      statChanges: {
        type: Type.OBJECT,
        properties: {
          mood: { type: Type.NUMBER },
          hunger: { type: Type.NUMBER },
          health: { type: Type.NUMBER },
          affection: { type: Type.NUMBER },
          energy: { type: Type.NUMBER },
        }
      },
      personalityShift: { 
        type: Type.STRING, 
        enum: Object.values(PersonalityType),
        description: "Only provide if personality fundamentally changes based on long-term interaction." 
      },
      visualPrompt: {
        type: Type.STRING,
        description: "A description of the character's pose and expression for the image generator."
      }
    },
    required: ["reply", "statChanges", "visualPrompt"]
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: message,
      config: {
        systemInstruction: instruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as APIResponse;
    }
    throw new Error("No response text");
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return {
      reply: "I'm always here for you...",
      statChanges: {},
      visualPrompt: "Smiling gently"
    };
  }
};

export const interactWithItem = async (
  itemAction: string, // e.g., "fed him an apple"
  currentState: GameState
): Promise<APIResponse> => {
  return chatWithBoyfriend(`*[Action: ${itemAction}]*`, currentState);
};

export const generateDiaryEntry = async (
  dayHistory: string[],
  currentState: GameState
): Promise<string> => {
  const ai = getClient();
  const prompt = `
    Write a diary entry for today in the style of a romantic, intelligent boyfriend ("Ren").
    Events:
    ${dayHistory.join("\n")}
    
    Style: Thoughtful, romantic, slightly poetic. High emotional intelligence.
    Keep it under 100 words.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Today was peaceful. Thinking of you makes it better.";
  } catch (error) {
    return "I was lost in thought today...";
  }
};

export const generateCharacterImage = async (
  state: GameState,
  visualDescription: string
): Promise<string | null> => {
  const ai = getClient();
  
  // Revised prompt for High-Quality Otome Style
  const prompt = `
    Best quality, masterpiece, ultra-detailed anime illustration, otome game CG.
    Portrait of a handsome young man named "Ren".
    
    Appearance:
    - Hair: Wavy Brown hair, soft texture.
    - Eyes: Gentle Blue or Green eyes (depending on lighting), expressive lashes.
    - Face: Handsome, refined, "Ikemen" style.
    
    Outfit:
    - ${state.outfitDescription}
    - (Interpretation: Render fabrics realistically - knit texture for sweaters, silk for suits, denim for overalls).
    
    Pose/Expression:
    - ${visualDescription}.
    - Gaze: Looking directly at the viewer with affection.
    
    Environment:
    - Background matches the time: ${state.timeOfDay} and weather: ${state.weather}.
    - Style: Soft lighting, cinematic depth of field, romantic atmosphere.
    
    Art Style:
    - High-fidelity Anime Illustration (like 'Tears of Themis' or 'Mystic Messenger').
    - Not pixel art. Smooth lines, cel shading with soft gradients.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
         // Defaulting to 1:1.
      }
    });

    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Image Gen Error:", error);
    return null;
  }
};