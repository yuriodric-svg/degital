import { FoodItem, PersonalityType } from "./types";

export const INITIAL_STATS = {
  mood: 70,
  hunger: 80,
  health: 90,
  affection: 50,
  energy: 80
};

export const FOOD_ITEMS: FoodItem[] = [
  { id: 'coffee', name: 'Black Coffee', icon: '☕', value: 5, type: 'savory' },
  { id: 'sandwich', name: 'Club Sandwich', icon: '🥪', value: 30, type: 'savory' },
  { id: 'wine', name: 'Red Wine', icon: '🍷', value: 15, type: 'sweet' },
  { id: 'steak', name: 'Steak', icon: '🥩', value: 40, type: 'savory' },
  { id: 'burger', name: 'Gourmet Burger', icon: '🍔', value: 40, type: 'junk' },
  { id: 'sushi', name: 'Sushi Set', icon: '🍣', value: 35, type: 'healthy' },
];

export const PERSONALITY_TRAITS = {
  [PersonalityType.GENTLE]: "Protective, mature, soft-spoken but firm.",
  [PersonalityType.COLD]: "Calculating, cool, hard to read, slightly arrogant.",
  [PersonalityType.ENERGETIC]: "Charismatic, teasing, adventurous, bold.",
  [PersonalityType.POSSESSIVE]: "Dominant, intense, jealous, demanding.",
  [PersonalityType.DEPRESSED]: "Brooding, cynical, philosophical, distant."
};

// Fallback image (More mature/edgy placeholder)
export const FALLBACK_IMAGE = "https://i.pinimg.com/736x/55/b9/31/55b931920839e5527236526115993720.jpg"; 
