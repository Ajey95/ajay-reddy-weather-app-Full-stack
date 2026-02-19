import { useState, useEffect, useCallback } from 'react';

interface UseVoiceAssistantProps {
    onSearch?: (term: string) => void;
    onTranscript?: (term: string) => void;
}

export const useVoiceAssistant = ({ onSearch, onTranscript }: UseVoiceAssistantProps) => {
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [supported, setSupported] = useState(false);

    useEffect(() => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
            setSupported(true);
        }
    }, []);

    const speak = useCallback((text: string) => {
        if (!supported) return;

        // Cancel current speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        // Try to select a decent voice
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Samantha'));
        if (preferredVoice) utterance.voice = preferredVoice;

        window.speechSynthesis.speak(utterance);
    }, [supported]);

    const stopSpeaking = useCallback(() => {
        if (supported) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
        }
    }, [supported]);

    const startListening = useCallback(() => {
        if (!supported) return;

        const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
        const recognition = new SpeechRecognition();

        recognition.continuous = false;
        recognition.interimResults = true; // Enable interim results to show typing effect
        recognition.lang = 'en-US';

        recognition.onstart = () => setIsListening(true);

        recognition.onresult = (event: any) => {
            let finalTranscript = '';
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                } else {
                    interimTranscript += event.results[i][0].transcript;
                }
            }

            // If we have a final result, search. If interim, just update input for "understanding"
            if (finalTranscript) {
                console.log('Voice final:', finalTranscript);
                onTranscript?.(finalTranscript); // Final update to input
                onSearch?.(finalTranscript);     // Trigger search
                setIsListening(false);
            } else if (interimTranscript) {
                onTranscript?.(interimTranscript);
            }
        };

        recognition.onerror = (event: any) => {
            console.error('Voice error:', event.error);
            setIsListening(false);
            speak("Sorry, I didn't catch that.");
        };

        recognition.onend = () => setIsListening(false);

        recognition.start();
    }, [supported, onSearch, speak]);

    return {
        supported,
        isListening,
        isSpeaking,
        speak,
        stopSpeaking,
        startListening
    };
};
