import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  Download, 
  Play, 
  Pause, 
  History as HistoryIcon, 
  Settings, 
  Trash2, 
  Sparkles,
  Volume2,
  FastForward,
  Type,
  Languages,
  Smile,
  FileText,
  Share2,
  Check,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Toaster, toast } from 'sonner';
import { generateSpeech, processScript } from './services/geminiService';
import { VoiceName, Emotion, Language, VOICES, EMOTIONS, LANGUAGES, HistoryItem } from './types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [text, setText] = useState('');
  const [voice, setVoice] = useState<VoiceName>('Zephyr');
  const [emotion, setEmotion] = useState<Emotion>('Professional');
  const [language, setLanguage] = useState<Language>('English');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [volume, setVolume] = useState(1);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
      audioRef.current.volume = volume;
      // Note: Pitch shifting is not natively supported by all browsers via playbackRate without changing speed.
      // Most modern browsers preserve pitch by default when changing playbackRate.
    }
  }, [speed, volume]);

  useEffect(() => {
    const savedHistory = localStorage.getItem('vocalize_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('vocalize_history', JSON.stringify(history));
  }, [history]);

  const handleGenerate = async () => {
    if (!text.trim()) {
      toast.error('Please enter some text');
      return;
    }

    setIsGenerating(true);
    try {
      const url = await generateSpeech(text, voice, emotion, language);
      setAudioUrl(url);
      
      const newItem: HistoryItem = {
        id: crypto.randomUUID(),
        text: text.slice(0, 100),
        voice,
        emotion,
        language,
        audioUrl: url,
        timestamp: Date.now()
      };
      
      setHistory(prev => [newItem, ...prev].slice(0, 50));
      toast.success('Voice generated successfully!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate voice. Please check your API key.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleProcess = async (action: 'correct' | 'rewrite' | 'format') => {
    if (!text.trim()) return;
    setIsProcessing(true);
    try {
      const result = await processScript(text, action);
      setText(result);
      toast.success(`Script ${action}ed!`);
    } catch (error) {
      toast.error('Failed to process script');
    } finally {
      setIsProcessing(false);
    }
  };

  const togglePlayback = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const downloadAudio = (url: string, name: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `vocalize-${name}-${Date.now()}.wav`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
    toast.info('Item removed from history');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-orange-500/30">
      <Toaster position="top-center" theme="dark" />
      
      {/* Header */}
      <header className="sticky top-0 z-50 glass px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
            <Mic className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Vocalize AI</h1>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-white/5 rounded-lg transition-colors">
            <Settings className="w-5 h-5 text-neutral-400" />
          </button>
          <div className="h-6 w-[1px] bg-neutral-800" />
          <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-500/10 border border-orange-500/20 rounded-full">
            <Sparkles className="w-4 h-4 text-orange-500" />
            <span className="text-xs font-medium text-orange-500 uppercase tracking-wider">Pro Plan</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input & Controls */}
        <div className="lg:col-span-8 space-y-8">
          {/* Text Input Area */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-neutral-400">
                <Type className="w-4 h-4" />
                <span className="text-sm font-medium uppercase tracking-widest">Script Input</span>
              </div>
              <span className="text-xs text-neutral-500">{text.length} / 20,000 words</span>
            </div>
            
            <div className="relative group">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your script here or start typing..."
                className="w-full h-[400px] input-field resize-none text-lg leading-relaxed"
              />
              <div className="absolute bottom-4 right-4 flex gap-2">
                <button 
                  onClick={() => handleProcess('correct')}
                  disabled={isProcessing || !text}
                  className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-xs font-medium transition-colors flex items-center gap-2"
                >
                  <Check className="w-3 h-3" /> Auto Correct
                </button>
                <button 
                  onClick={() => handleProcess('rewrite')}
                  disabled={isProcessing || !text}
                  className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-xs font-medium transition-colors flex items-center gap-2"
                >
                  <Sparkles className="w-3 h-3" /> Rewrite
                </button>
              </div>
            </div>
          </section>

          {/* Voice Settings */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-neutral-500 uppercase tracking-widest">
                <Volume2 className="w-3 h-3" /> Voice Actor
              </label>
              <select 
                value={voice}
                onChange={(e) => setVoice(e.target.value as VoiceName)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-3 text-sm focus:ring-2 focus:ring-orange-500/50 outline-none"
              >
                {VOICES.map(v => (
                  <option key={v.id} value={v.id}>{v.name} ({v.gender})</option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-neutral-500 uppercase tracking-widest">
                <Smile className="w-3 h-3" /> Emotion
              </label>
              <select 
                value={emotion}
                onChange={(e) => setEmotion(e.target.value as Emotion)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-3 text-sm focus:ring-2 focus:ring-orange-500/50 outline-none"
              >
                {EMOTIONS.map(e => (
                  <option key={e} value={e}>{e}</option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-neutral-500 uppercase tracking-widest">
                <Languages className="w-3 h-3" /> Language
              </label>
              <select 
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-3 text-sm focus:ring-2 focus:ring-orange-500/50 outline-none"
              >
                {LANGUAGES.map(l => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
          </section>

          {/* Advanced Controls */}
          <section className="glass rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="flex justify-between text-xs font-medium text-neutral-400">
                <span>Speed</span>
                <span>{speed}x</span>
              </div>
              <input 
                type="range" min="0.5" max="2" step="0.1" value={speed} 
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="w-full accent-orange-500"
              />
            </div>
            <div className="space-y-4">
              <div className="flex justify-between text-xs font-medium text-neutral-400">
                <span>Pitch</span>
                <span>{pitch}x</span>
              </div>
              <input 
                type="range" min="0.5" max="1.5" step="0.1" value={pitch}
                onChange={(e) => setPitch(parseFloat(e.target.value))}
                className="w-full accent-orange-500"
              />
            </div>
            <div className="space-y-4">
              <div className="flex justify-between text-xs font-medium text-neutral-400">
                <span>Volume</span>
                <span>{Math.round(volume * 100)}%</span>
              </div>
              <input 
                type="range" min="0" max="1" step="0.1" value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-full accent-orange-500"
              />
            </div>
          </section>

          {/* Action Button */}
          <button 
            onClick={handleGenerate}
            disabled={isGenerating || !text}
            className="w-full btn-primary flex items-center justify-center gap-3 text-lg shadow-xl shadow-orange-500/20"
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating Voice...
              </>
            ) : (
              <>
                <Mic className="w-6 h-6" />
                Generate Voiceover
              </>
            )}
          </button>
        </div>

        {/* Right Column: Player & History */}
        <div className="lg:col-span-4 space-y-8">
          {/* Player Card */}
          <AnimatePresence>
            {audioUrl && (
              <motion.section 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-3xl p-6 space-y-6 border-orange-500/20 bg-orange-500/5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-orange-500 uppercase tracking-widest">Now Playing</span>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => downloadAudio(audioUrl, voice)}
                      className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                    >
                      <Download className="w-5 h-5 text-neutral-400" />
                    </button>
                    <button className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                      <Share2 className="w-5 h-5 text-neutral-400" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <button 
                    onClick={togglePlayback}
                    className="w-16 h-16 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 transition-transform active:scale-95"
                  >
                    {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
                  </button>
                  <div>
                    <h3 className="font-bold text-lg">{voice} Voiceover</h3>
                    <p className="text-sm text-neutral-400">{emotion} • {language}</p>
                  </div>
                </div>

                <audio 
                  ref={audioRef} 
                  src={audioUrl} 
                  onEnded={() => setIsPlaying(false)}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  className="hidden"
                />
                
                {/* Waveform Visualization Placeholder */}
                <div className="h-12 flex items-end gap-1 px-2">
                  {[...Array(20)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={isPlaying ? { height: [10, Math.random() * 40 + 10, 10] } : { height: 10 }}
                      transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.05 }}
                      className="flex-1 bg-orange-500/40 rounded-full"
                    />
                  ))}
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {/* History List */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-neutral-400">
                <HistoryIcon className="w-4 h-4" />
                <span className="text-sm font-medium uppercase tracking-widest">Recent Projects</span>
              </div>
              <button 
                onClick={() => setHistory([])}
                className="text-xs text-neutral-500 hover:text-red-400 transition-colors"
              >
                Clear All
              </button>
            </div>

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
              {history.length === 0 ? (
                <div className="py-12 text-center space-y-3 border-2 border-dashed border-neutral-800 rounded-2xl">
                  <FileText className="w-8 h-8 text-neutral-700 mx-auto" />
                  <p className="text-sm text-neutral-500">No history yet</p>
                </div>
              ) : (
                history.map((item) => (
                  <motion.div 
                    key={item.id}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="group glass p-4 rounded-2xl hover:border-neutral-700 transition-all"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex gap-2">
                        <span className="px-2 py-0.5 bg-neutral-800 rounded text-[10px] font-bold text-neutral-400 uppercase">{item.voice}</span>
                        <span className="px-2 py-0.5 bg-neutral-800 rounded text-[10px] font-bold text-neutral-400 uppercase">{item.language}</span>
                      </div>
                      <button 
                        onClick={() => deleteHistoryItem(item.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 rounded transition-all"
                      >
                        <Trash2 className="w-4 h-4 text-neutral-600 hover:text-red-500" />
                      </button>
                    </div>
                    <p className="text-sm text-neutral-300 line-clamp-2 mb-3 leading-relaxed">
                      {item.text}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-neutral-500">
                        {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            setAudioUrl(item.audioUrl);
                            setVoice(item.voice);
                            setEmotion(item.emotion);
                            setLanguage(item.language);
                          }}
                          className="p-2 hover:bg-orange-500/10 rounded-lg transition-colors"
                        >
                          <Play className="w-4 h-4 text-orange-500" />
                        </button>
                        <button 
                          onClick={() => downloadAudio(item.audioUrl, item.voice)}
                          className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                        >
                          <Download className="w-4 h-4 text-neutral-400" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-900 mt-20 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3 opacity-50">
            <Mic className="w-5 h-5" />
            <span className="font-bold">Vocalize AI</span>
          </div>
          <div className="flex gap-8 text-sm text-neutral-500">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">API Documentation</a>
          </div>
          <p className="text-xs text-neutral-600">© 2026 Vocalize AI. Powered by Gemini.</p>
        </div>
      </footer>
    </div>
  );
}

