// File: src/hooks/useSpeechSynthesis.ts
import { useState, useEffect, useCallback, useRef } from 'react';

interface UseSpeechSynthesisReturn {
  speak: (text: string, options?: SpeechOptions) => Promise<void>;
  cancel: () => void;
  pause: () => void;
  resume: () => void;
  speaking: boolean;
  paused: boolean;
  supported: boolean;
  voices: SpeechSynthesisVoice[];
  error: string | null;
  selectedVoice: SpeechSynthesisVoice | null;
  selectFemaleVoice: () => void;
  getSpeechParameters: () => { rate: number; pitch: number; volume: number };
}

interface SpeechOptions {
  voice?: SpeechSynthesisVoice;
  rate?: number;
  pitch?: number;
  volume?: number;
}

export const useSpeechSynthesis = (): UseSpeechSynthesisReturn => {
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  
  // Check browser support
  const supported = typeof window !== 'undefined' && 
    'speechSynthesis' in window && 
    'SpeechSynthesisUtterance' in window;

  useEffect(() => {
    if (!supported) {
      setError('Speech synthesis is not supported in this browser');
      return;
    }

    // Load available voices
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      
      // Select a default voice (prefer female English voices)
      const englishVoices = availableVoices.filter(voice => 
        voice.lang.startsWith('en')
      );
      
      // Enhanced female voice detection
      const femaleVoice = englishVoices.find(voice => 
        voice.name.toLowerCase().includes('female') || 
        voice.name.toLowerCase().includes('samantha') ||
        voice.name.toLowerCase().includes('victoria') ||
        voice.name.toLowerCase().includes('karen') ||
        voice.name.toLowerCase().includes('alex') ||
        voice.name.toLowerCase().includes('sarah') ||
        voice.name.toLowerCase().includes('lisa') ||
        voice.name.toLowerCase().includes('jennifer') ||
        voice.name.toLowerCase().includes('emma') ||
        voice.name.toLowerCase().includes('sophie') ||
        voice.name.toLowerCase().includes('zira') ||
        voice.name.toLowerCase().includes('helena') ||
        voice.name.toLowerCase().includes('hazel') ||
        voice.name.toLowerCase().includes('google uk english female') ||
        voice.name.toLowerCase().includes('google us english female')
      );
      
      const selectedVoice = femaleVoice || englishVoices[0] || availableVoices[0];
      setSelectedVoice(selectedVoice);
      
      // Log the selected voice for debugging

      console.log('Selected voice:', selectedVoice?.name, selectedVoice?.lang);
      
      return selectedVoice;
    };

    // Load voices when they're available
    if (window.speechSynthesis.getVoices().length > 0) {
      loadVoices();
    } else {
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    }

    return () => {
      if (supported) {
        window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
        window.speechSynthesis.cancel();
      }
    };
  }, [supported]);

  const speak = useCallback(async (text: string, options: SpeechOptions = {}) => {
    if (!supported) {
      console.error('Speech synthesis not supported');
      return;
    }

    // Cancel any ongoing speech and ensure clean state
    window.speechSynthesis.cancel();
    
    // Small delay to ensure previous speech is fully stopped
    await new Promise(resolve => setTimeout(resolve, 50));

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Set options
      if (options.voice) {
        utterance.voice = options.voice;
        console.log('Using provided voice:', options.voice.name);
      } else {
        // Use selected female voice or fallback to default
        if (selectedVoice) {
          utterance.voice = selectedVoice;
          console.log('Using selected female voice:', selectedVoice.name);
        } else {
          const defaultVoice = voices.find(v => v.default) || voices[0];
          if (defaultVoice) {
            utterance.voice = defaultVoice;
            console.log('Using fallback voice:', defaultVoice.name);
          }
        }
      }
      
      // Optimized speech parameters for more elegant and stable voice
      utterance.rate = options.rate || 0.85; // Slower rate for more elegant speech
      utterance.pitch = options.pitch || 1.1; // Slightly higher pitch for clarity
      utterance.volume = options.volume || 0.9; // Slightly lower volume to prevent distortion
      
      // Event handlers
      utterance.onstart = () => {
        setSpeaking(true);
        setPaused(false);
        setError(null);
        console.log('Speech started with voice:', utterance.voice?.name);
      };
      
      utterance.onend = () => {
        setSpeaking(false);
        setPaused(false);
        console.log('Speech ended');
      };
      
      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event);
        setError(`Speech synthesis error: ${event.error}`);
        setSpeaking(false);
        setPaused(false);
      };
      
      utterance.onpause = () => {
        setPaused(true);
        console.log('Speech paused');
      };
      
      utterance.onresume = () => {
        setPaused(false);
        console.log('Speech resumed');
      };
      
      utteranceRef.current = utterance;
      
      // Add a small delay to ensure voice is properly initialized and prevent breaking
      setTimeout(() => {
        // Double-check that the voice is still available
        if (utterance.voice && window.speechSynthesis.getVoices().includes(utterance.voice)) {
          window.speechSynthesis.speak(utterance);
        } else {
          console.warn('Voice not available, using default');
          utterance.voice = null; // Let the browser choose the best available voice
          window.speechSynthesis.speak(utterance);
        }
      }, 150); // Slightly longer delay for better stability
      
    } catch (err) {
      console.error('Error in speech synthesis:', err);
      setError('Failed to synthesize speech');
      setSpeaking(false);
    }
  }, [supported, voices, selectedVoice]);

  const cancel = useCallback(() => {
    if (!supported) return;
    
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
    utteranceRef.current = null;
  }, [supported]);

  const pause = useCallback(() => {
    if (!supported || !speaking) return;
    
    window.speechSynthesis.pause();
  }, [supported, speaking]);

  const resume = useCallback(() => {
    if (!supported || !paused) return;
    
    window.speechSynthesis.resume();
  }, [supported, paused]);

  const selectFemaleVoice = useCallback(() => {
    if (!supported || voices.length === 0) return;
    
    const englishVoices = voices.filter(voice => voice.lang.startsWith('en'));
    const femaleVoice = englishVoices.find(voice => 
      voice.name.toLowerCase().includes('female') || 
      voice.name.toLowerCase().includes('samantha') ||
      voice.name.toLowerCase().includes('victoria') ||
      voice.name.toLowerCase().includes('karen') ||
      voice.name.toLowerCase().includes('alex') ||
      voice.name.toLowerCase().includes('sarah') ||
      voice.name.toLowerCase().includes('lisa') ||
      voice.name.toLowerCase().includes('jennifer') ||
      voice.name.toLowerCase().includes('emma') ||
      voice.name.toLowerCase().includes('sophie') ||
      voice.name.toLowerCase().includes('zira') ||
      voice.name.toLowerCase().includes('helena') ||
      voice.name.toLowerCase().includes('hazel') ||
      voice.name.toLowerCase().includes('google uk english female') ||
      voice.name.toLowerCase().includes('google us english female')
    );
    
    if (femaleVoice) {
      setSelectedVoice(femaleVoice);
      console.log('Manually selected female voice:', femaleVoice.name);
    }
  }, [supported, voices]);

  const getSpeechParameters = useCallback(() => {
    return {
      rate: 0.85,
      pitch: 1.1,
      volume: 0.9
    };
  }, []);

  return {
    speak,
    cancel,
    pause,
    resume,
    speaking,
    paused,
    supported,
    voices,
    error,
    selectedVoice,
    selectFemaleVoice,
    getSpeechParameters
  };
};