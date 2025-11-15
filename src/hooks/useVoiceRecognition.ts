import { useState, useEffect, useRef, useCallback } from 'react';

interface UseVoiceRecognitionReturn {
  transcript: string;
  interimTranscript: string;
  rawTranscript: string; // Unprocessed transcript
  cleanTranscript: string; // Processed transcript
  isRecognizing: boolean;
  isSupported: boolean;
  error: string | null;
  confidence: number;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
}

// Extend Window interface for SpeechRecognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export const useVoiceRecognition = (): UseVoiceRecognitionReturn => {
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [rawTranscript, setRawTranscript] = useState('');
  const [cleanTranscript, setCleanTranscript] = useState('');
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(0);
  
  const recognitionRef = useRef<any>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();
  const lastResultTimeRef = useRef<number>(Date.now());

  // Check browser support
  const isSupported = typeof window !== 'undefined' && 
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  // Enhanced text processing function
  const processTranscript = useCallback((text: string): string => {
    if (!text) return '';

    // Preserve very short responses as-is
    const shortResponses = ['yes', 'no', 'ok', 'okay', 'sure', 'yeah', 'nope', 'yep', 'cancel', 'stop', 'proceed', 'correct', 'wrong'];
    const trimmedLower = text.trim().toLowerCase();
    if (shortResponses.includes(trimmedLower)) {
      return text.trim();
    }

    let processed = text;

    // 1. Handle filler words - remove unless they seem meaningful
    const fillerWords = /\b(um+|uh+|er+|ah+|like\s+like|you\s+know|sort\s+of|kind\s+of)\b/gi;
    
    // Remove filler words for cleaner speech
    processed = processed.replace(fillerWords, '');

    // 2. Clean up multiple spaces
    processed = processed.replace(/\s+/g, ' ');

    // 3. Handle low confidence words - keep as-is without marking
    // Removed confidence-based word marking to clean up UI

    // 4. Fix capitalization
    processed = processed.replace(/^\w/, (c) => c.toUpperCase());
    
    // Capitalize after periods, question marks, exclamation marks
    processed = processed.replace(/([.!?]\s*)([a-z])/g, (match, punctuation, letter) => {
      return punctuation + letter.toUpperCase();
    });

    // 5. Clean up the text (removed automatic punctuation)
    processed = processed.trim();

    // 6. Handle common speech-to-text errors
    // Removed auto-corrections to keep speech processing simple and clean

    return processed;
  }, []);

  useEffect(() => {
    if (!isSupported) {
      setError('Speech recognition is not supported in this browser');
      return;
    }

    // Initialize speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    // Enhanced configuration for better accuracy
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 3; // Get multiple alternatives
    // Note: grammars property removed as it requires SpeechGrammarList, not null

    // Event handlers
    recognition.onstart = () => {
      console.log('Speech recognition started');
      setIsRecognizing(true);
      setError(null);
      setConfidence(0);
      lastResultTimeRef.current = Date.now();
    };

    recognition.onend = () => {
      console.log('Speech recognition ended');
      setIsRecognizing(false);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsRecognizing(false);

      // Handle specific errors
      switch (event.error) {
        case 'no-speech':
          setError('No speech detected. Please speak clearly and try again.');
          break;
        case 'audio-capture':
          setError('No microphone found. Please check your microphone setup.');
          break;
        case 'not-allowed':
          setError('Microphone permission denied. Please allow microphone access and try again.');
          break;
        case 'network':
          setError('Network error. Please check your internet connection.');
          break;
        case 'service-not-allowed':
          setError('Speech recognition service not allowed. Please try again.');
          break;
        default:
          setError(`Speech recognition error: ${event.error}. Please try again.`);
      }
    };

    recognition.onresult = (event: any) => {
      let interimText = '';
      let finalText = '';
      let bestConfidence = 0;
      let rawText = '';

      // Process results with confidence scoring
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        
        // Get the best alternative (highest confidence)
        let bestAlternative = result[0];
        let altConfidence = result[0].confidence || 0;

        // Check other alternatives if available
        for (let j = 1; j < result.length; j++) {
          const alt = result[j];
          const altConf = alt.confidence || 0;
          if (altConf > altConfidence) {
            bestAlternative = alt;
            altConfidence = altConf;
          }
        }

        const text = bestAlternative.transcript;
        rawText += text;
        bestConfidence = Math.max(bestConfidence, altConfidence);

        if (result.isFinal) {
          finalText += text;
        } else {
          interimText += text;
        }
      }

      // Store raw transcript
      setRawTranscript(rawText);
      setConfidence(bestConfidence);

      // Update transcripts
      if (finalText) {
        const processedFinal = processTranscript(finalText);
        setTranscript(prev => {
          const combined = prev + ' ' + finalText;
          return combined.trim();
        });
        setCleanTranscript(prev => {
          const combined = prev + ' ' + processedFinal;
          return combined.trim();
        });
        setInterimTranscript('');
      } else {
        const processedInterim = processTranscript(interimText);
        setInterimTranscript(processedInterim);
      }

      // Only reset timeout if we actually got new speech
      if (finalText || interimText) {
        lastResultTimeRef.current = Date.now();
        
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        
        // Only auto-stop after actual silence, not just between words
        timeoutRef.current = setTimeout(() => {
          const timeSinceLastResult = Date.now() - lastResultTimeRef.current;
          if (timeSinceLastResult >= 4500 && recognitionRef.current && isRecognizing) {
            console.log('Auto-stopping due to silence');
            recognitionRef.current.stop();
          }
        }, 5000); // Increased to 5 seconds for better tolerance
      }
    };

    recognition.onspeechend = () => {
      console.log('Speech ended');
    };

    recognition.onnomatch = () => {
      console.log('No speech match found');
      setError('Could not understand speech. Please speak more clearly.');
    };

    recognitionRef.current = recognition;

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (recognitionRef.current && isRecognizing) {
        recognitionRef.current.stop();
      }
    };
  }, [isSupported, isRecognizing, processTranscript]);

  const startListening = useCallback(() => {
    if (!isSupported) {
      setError('Speech recognition is not supported');
      return;
    }

    if (recognitionRef.current && !isRecognizing) {
      try {
        // Reset state
        setTranscript('');
        setInterimTranscript('');
        setRawTranscript('');
        setCleanTranscript('');
        setError(null);
        setConfidence(0);
        lastResultTimeRef.current = Date.now();
        
        // Start recognition
        recognitionRef.current.start();
        console.log('Speech recognition started successfully');
      } catch (err: any) {
        console.error('Error starting recognition:', err);
        
        // Handle specific error cases
        if (err.message && err.message.includes('already started')) {
          // Recognition is already running, try to stop and restart
          try {
            recognitionRef.current.stop();
            setTimeout(() => {
              recognitionRef.current?.start();
            }, 100);
          } catch (restartErr) {
            console.error('Error restarting recognition:', restartErr);
            setError('Failed to restart speech recognition. Please try again.');
          }
        } else {
          setError('Failed to start speech recognition. Please check microphone permissions and try again.');
        }
      }
    }
  }, [isSupported, isRecognizing]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isRecognizing) {
      recognitionRef.current.stop();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    }
  }, [isRecognizing]);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    setRawTranscript('');
    setCleanTranscript('');
    setConfidence(0);
  }, []);

  return {
    transcript: transcript + interimTranscript, // Combined for backward compatibility
    interimTranscript,
    rawTranscript, // Unprocessed original
    cleanTranscript: cleanTranscript + (interimTranscript ? ' ' + processTranscript(interimTranscript) : ''), // Processed version
    isRecognizing,
    isSupported,
    error,
    confidence,
    startListening,
    stopListening,
    resetTranscript
  };
};