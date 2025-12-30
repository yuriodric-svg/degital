import React, { useState, useEffect } from 'react';
import { GameState, PersonalityType, WeatherType, TimeOfDay, CharacterStats, ChatMessage, FoodItem } from './types';
import { INITIAL_STATS, FOOD_ITEMS, FALLBACK_IMAGE } from './constants';
import { StatsPanel } from './components/StatsPanel';
import { ActionMenu } from './components/ActionMenu';
import { ChatWindow } from './components/ChatWindow';
import { chatWithBoyfriend, interactWithItem, generateCharacterImage, generateDiaryEntry } from './services/geminiService';
import { Book, RefreshCw, AlertTriangle, CloudRain, Snowflake, Sparkles } from 'lucide-react';

const DECAY_INTERVAL = 30000; // 30 seconds

// Helper to map WMO codes to our WeatherType
const mapWeatherCode = (code: number): WeatherType => {
  if (code <= 1) return WeatherType.SUNNY;
  if (code <= 3) return WeatherType.CLOUDY;
  if (code <= 48) return WeatherType.CLOUDY; // Fog
  if (code <= 67) return WeatherType.RAINY; // Rain
  if (code <= 77) return WeatherType.SNOWY;
  if (code <= 82) return WeatherType.RAINY; // Showers
  if (code <= 86) return WeatherType.SNOWY;
  if (code >= 95) return WeatherType.RAINY; // Thunderstorm
  return WeatherType.SUNNY;
};

export default function App() {
  // Game State
  const [stats, setStats] = useState<CharacterStats>(INITIAL_STATS);
  const [personality, setPersonality] = useState<PersonalityType>(PersonalityType.GENTLE);
  const [weather, setWeather] = useState<WeatherType>(WeatherType.SUNNY);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(TimeOfDay.MORNING);
  const [outfit, setOutfit] = useState<string>("Beige cardigan and white shirt, reading a book");
  
  // UI State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isDiaryOpen, setIsDiaryOpen] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [diaryContent, setDiaryContent] = useState<string>("");
  const [eventLog, setEventLog] = useState<string[]>([]);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  // Environment Ticker & Real-time Weather
  useEffect(() => {
    // Time Logic
    const updateTime = () => {
      const hour = new Date().getHours();
      if (hour >= 6 && hour < 12) setTimeOfDay(TimeOfDay.MORNING);
      else if (hour >= 12 && hour < 17) setTimeOfDay(TimeOfDay.AFTERNOON);
      else if (hour >= 17 && hour < 21) setTimeOfDay(TimeOfDay.EVENING);
      else setTimeOfDay(TimeOfDay.NIGHT);
    };
    updateTime();

    // Weather Fetching
    const fetchWeather = async () => {
      if (!("geolocation" in navigator)) return;

      navigator.geolocation.getCurrentPosition(async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=weather_code&timezone=auto`
          );
          const data = await response.json();
          if (data.current) {
            const newWeather = mapWeatherCode(data.current.weather_code);
            setWeather(prev => {
              if (prev !== newWeather) {
                 setTimeout(() => {
                    updateCharacterVisual(`noticing the weather is ${newWeather}, gentle smile`);
                 }, 1000);
              }
              return newWeather;
            });
          }
        } catch (error) {
          console.error("Weather fetch failed", error);
        }
      }, (err) => {
        console.warn("Geolocation denied", err);
      });
    };

    fetchWeather();
    
    // Initial Visual
    updateCharacterVisual("looking at player with a gentle, welcoming smile");

    // Stat Decay
    const timer = setInterval(() => {
      setStats(prev => ({
        ...prev,
        hunger: Math.max(0, prev.hunger - 2),
        energy: Math.max(0, prev.energy - 1),
        mood: Math.max(0, prev.mood - (prev.hunger < 30 ? 2 : 0.5)),
        health: Math.max(0, prev.health - (prev.hunger < 10 ? 1 : 0))
      }));
    }, DECAY_INTERVAL);

    const envTimer = setInterval(() => {
      updateTime();
      fetchWeather();
    }, 600000);

    return () => {
      clearInterval(timer);
      clearInterval(envTimer);
    };
  }, []);

  useEffect(() => {
    let newOutfit = "Casual white shirt and beige cardigan";
    
    // Otome Style Outfit Logic based on references
    if (weather === WeatherType.SNOWY) {
       newOutfit = "Thick blue winter coat with a red knit scarf"; // Reference Image 4
    } else if (weather === WeatherType.RAINY) {
       newOutfit = "High-collar trench coat, holding a clear umbrella";
    } else {
      switch (timeOfDay) {
        case TimeOfDay.MORNING:
          newOutfit = "Cozy beige cable-knit sweater, glasses, reading a book"; // Reference Image 1
          break;
        case TimeOfDay.AFTERNOON:
          // Active/Farm look from Reference Image 2
          newOutfit = "Yellow work shirt with denim overalls, rolled up sleeves";
          break;
        case TimeOfDay.EVENING:
          newOutfit = "Stylish scarf with autumn coat"; // Reference Image 5
          break;
        case TimeOfDay.NIGHT:
          newOutfit = "Elegant white formal suit with gold accents"; // Reference Image 3
          break;
      }
    }
    setOutfit(newOutfit);
  }, [timeOfDay, weather]);

  const updateCharacterVisual = async (visualPrompt: string) => {
    if (isGeneratingImage) return;
    setIsGeneratingImage(true);
    const state: GameState = {
      stats, personality, weather, timeOfDay, lastInteraction: Date.now(), outfitDescription: outfit
    };
    
    try {
      const url = await generateCharacterImage(state, visualPrompt);
      if (url) setImageUrl(url);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleStatUpdate = (changes: Partial<CharacterStats>) => {
    setStats(prev => {
      const next = { ...prev };
      (Object.keys(changes) as Array<keyof CharacterStats>).forEach(key => {
        if (changes[key] !== undefined) {
          next[key] = Math.max(0, Math.min(100, next[key] + (changes[key] || 0)));
        }
      });
      return next;
    });
  };

  const addMessage = (sender: 'user' | 'boyfriend', text: string) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString() + Math.random(),
      sender,
      text,
      timestamp: Date.now()
    }]);
  };

  const handleInteraction = async (
    type: 'chat' | 'action', 
    content: string, 
    displayMessage?: string
  ) => {
    setIsThinking(true);
    if (displayMessage) addMessage('user', displayMessage);
    
    const state: GameState = {
      stats, personality, weather, timeOfDay, lastInteraction: Date.now(), outfitDescription: outfit
    };

    try {
      const response = type === 'chat' 
        ? await chatWithBoyfriend(content, state)
        : await interactWithItem(content, state);

      addMessage('boyfriend', response.reply);
      handleStatUpdate(response.statChanges);
      setEventLog(prev => [...prev, `[${timeOfDay}] User ${type === 'chat' ? 'said' : 'did'}: ${content}. Response: ${response.reply}`]);

      if (response.personalityShift) {
        setPersonality(response.personalityShift);
      }

      if (response.visualPrompt) {
        updateCharacterVisual(response.visualPrompt);
      }

    } catch (e) {
      console.error(e);
      addMessage('boyfriend', "...");
    } finally {
      setIsThinking(false);
    }
  };

  const onSendMessage = (text: string) => {
    handleInteraction('chat', text, text);
  };

  const onFeed = (food: FoodItem) => {
    handleInteraction('action', `offered food: ${food.name}`, `*Offers ${food.name}*`);
  };

  const onHeal = () => {
    if (stats.health > 90) {
      addMessage('boyfriend', "I appreciate your concern, but I am feeling quite well.");
      return;
    }
    handleInteraction('action', 'gave medicine/care', '*Treats wounds/gives medicine*');
  };

  const generateDiary = async () => {
    setIsThinking(true);
    const state: GameState = {
       stats, personality, weather, timeOfDay, lastInteraction: Date.now(), outfitDescription: outfit
    };
    const entry = await generateDiaryEntry(eventLog, state);
    setDiaryContent(entry);
    setIsThinking(false);
  };

  // Elegant Otome Palette
  const getBgGradient = () => {
    switch (timeOfDay) {
      case TimeOfDay.MORNING: return 'bg-gradient-to-br from-[#fdfbf7] via-[#e2e8f0] to-[#cbd5e1]'; // Bright Studio
      case TimeOfDay.AFTERNOON: return 'bg-gradient-to-br from-[#f0f9ff] via-[#bfdbfe] to-[#60a5fa]'; // Clear Sky Blue
      case TimeOfDay.EVENING: return 'bg-gradient-to-br from-[#fff1f2] via-[#fda4af] to-[#f43f5e]'; // Sunset Romance
      case TimeOfDay.NIGHT: return 'bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#334155]'; // Deep Elegant Night
    }
  };

  return (
    <div className={`relative w-full h-screen overflow-hidden ${getBgGradient()} transition-colors duration-3000`}>
      
      {/* Light Overlay for Softness */}
      <div className="absolute inset-0 z-0 bg-white/10 pointer-events-none" />
      
      {/* Sparkles for Otome Effect */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
        {[...Array(5)].map((_, i) => (
             <Sparkles key={i} className="absolute text-white animate-pulse" style={{
                 top: `${20 + Math.random() * 60}%`,
                 left: `${20 + Math.random() * 60}%`,
                 animationDuration: `${2 + Math.random()}s`,
                 opacity: 0.6
             }} size={24} />
        ))}
      </div>

      {/* Character Image Layer */}
      <div className="absolute inset-0 flex items-center justify-center z-0 transition-all duration-1000">
        <div className="relative w-full h-full md:w-[700px] md:h-full flex items-center justify-center">
            {imageUrl ? (
              <img 
                src={imageUrl} 
                alt="Character" 
                className={`w-full h-full object-cover md:object-contain animate-fade-in transition-opacity duration-1000 drop-shadow-2xl ${isGeneratingImage ? 'opacity-90 blur-[2px]' : 'opacity-100'}`}
              />
            ) : (
               <img 
                src={FALLBACK_IMAGE}
                alt="Loading..."
                className="w-full h-full object-cover opacity-50 blur-lg"
               />
            )}
        </div>
      </div>
      
      {/* Weather Effects */}
      {weather === WeatherType.RAINY && (
        <div className="absolute inset-0 z-10 pointer-events-none mix-blend-overlay opacity-40 bg-[url('https://media.giphy.com/media/t7Qb8655Z1VfBGr5XB/giphy.gif')] bg-cover" />
      )}
      {weather === WeatherType.SNOWY && (
         <div className="absolute inset-0 z-10 pointer-events-none">
            {[...Array(30)].map((_, i) => (
                <div key={i} className="absolute text-white/70 animate-[bounce_10s_infinite]" style={{
                    left: `${Math.random() * 100}%`,
                    top: `${-20 + Math.random() * 50}%`,
                    animationDuration: `${5 + Math.random() * 10}s`,
                    fontSize: '12px'
                }}>❄</div>
            ))}
         </div>
      )}

      {/* Top HUD */}
      <div className="absolute top-0 left-0 w-full p-6 z-20 flex justify-between items-start">
        <StatsPanel stats={stats} />
        
        <div className="flex flex-col items-end gap-3">
           <div className="glass-panel px-6 py-2 rounded-full text-white/90 font-display tracking-widest uppercase flex items-center gap-3 shadow-lg">
             {weather === WeatherType.RAINY && <CloudRain size={16} />}
             {weather === WeatherType.SNOWY && <Snowflake size={16} />}
             <span className="text-sm font-semibold">{timeOfDay} • {weather}</span>
           </div>
           {isGeneratingImage && (
             <div className="glass-panel p-2 rounded-full text-amber-200 animate-spin border-none shadow-lg">
               <RefreshCw size={20} />
             </div>
           )}
        </div>
      </div>

      {/* Main Interaction Layer */}
      <div className="absolute bottom-8 left-0 w-full z-30 px-6">
        <div className="max-w-lg mx-auto">
           <ActionMenu 
             onFeed={onFeed}
             onChatToggle={() => setIsChatOpen(true)}
             onDiaryToggle={() => {
               setIsDiaryOpen(true);
               generateDiary();
             }}
             onHeal={onHeal}
             disabled={isThinking}
           />
        </div>
      </div>

      {/* Chat Overlay */}
      {isChatOpen && (
        <ChatWindow 
          messages={messages} 
          onSendMessage={onSendMessage} 
          onClose={() => setIsChatOpen(false)}
          isTyping={isThinking}
        />
      )}

      {/* Diary Modal */}
      {isDiaryOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md animate-fade-in">
          <div className="bg-[#fcf8e3] text-slate-800 w-full max-w-md rounded-sm shadow-2xl overflow-hidden relative border-8 border-double border-amber-200/50">
             <div className="bg-amber-100/50 p-4 flex justify-between items-center border-b border-amber-200">
                <h2 className="text-2xl font-display font-bold text-slate-700 flex items-center gap-2">
                  <span className="text-amber-500">✒</span> Ren's Journal
                </h2>
                <button onClick={() => setIsDiaryOpen(false)} className="text-slate-400 hover:text-slate-800"><X size={24} /></button>
             </div>
             <div className="p-8 bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')]">
                <div className="min-h-[200px] text-lg leading-relaxed text-slate-700 whitespace-pre-line font-serif italic">
                   {isThinking ? (
                     <div className="flex items-center gap-2 text-amber-600 animate-pulse">
                       <Book size={20} /> Writing entry...
                     </div>
                   ) : diaryContent}
                </div>
                <div className="mt-8 pt-4 border-t border-slate-300 flex justify-between items-center text-sm font-serif">
                  <span className="text-slate-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  <button 
                    onClick={() => setIsDiaryOpen(false)}
                    className="px-6 py-2 border border-slate-300 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors uppercase tracking-widest text-xs rounded-sm"
                  >
                    Close
                  </button>
                </div>
             </div>
          </div>
        </div>
      )}

      {!process.env.API_KEY && (
        <div className="absolute inset-0 z-[100] bg-slate-900 text-white flex items-center justify-center p-8 text-center">
           <div>
             <AlertTriangle className="mx-auto mb-4 text-amber-400" size={48} />
             <h1 className="text-3xl font-display font-bold mb-4">API KEY MISSING</h1>
             <p className="text-slate-300 text-xl font-light">Please configure your Google GenAI API Key to awaken him.</p>
           </div>
        </div>
      )}

    </div>
  );
}

// Helper for X icon
const X = ({size}: {size:number}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);