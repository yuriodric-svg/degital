export enum PersonalityType {
  GENTLE = 'Gentle',
  COLD = 'Cold',
  ENERGETIC = 'Energetic',
  POSSESSIVE = 'Possessive',
  DEPRESSED = 'Melancholic'
}

export enum WeatherType {
  SUNNY = 'Sunny',
  RAINY = 'Rainy',
  CLOUDY = 'Cloudy',
  SNOWY = 'Snowy'
}

export enum TimeOfDay {
  MORNING = 'Morning',
  AFTERNOON = 'Afternoon',
  EVENING = 'Evening',
  NIGHT = 'Night'
}

export interface CharacterStats {
  mood: number;      // 0-100
  hunger: number;    // 0-100 (100 is full)
  health: number;    // 0-100
  affection: number; // 0-100
  energy: number;    // 0-100
}

export interface GameState {
  stats: CharacterStats;
  personality: PersonalityType;
  weather: WeatherType;
  timeOfDay: TimeOfDay;
  lastInteraction: number;
  outfitDescription: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'boyfriend';
  text: string;
  timestamp: number;
}

export interface FoodItem {
  id: string;
  name: string;
  icon: string;
  value: number; // Hunger value
  type: 'sweet' | 'savory' | 'healthy' | 'junk';
}

export interface APIResponse {
  reply: string;
  statChanges: Partial<CharacterStats>;
  personalityShift?: PersonalityType;
  visualPrompt?: string; // Optional prompt for updating image
}
