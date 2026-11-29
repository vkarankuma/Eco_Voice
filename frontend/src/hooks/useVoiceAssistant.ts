import { useCallback, useEffect, useRef, useState } from "react";
import { LanguageCode, VoiceState } from "../types";

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function useVoiceAssistant(language: LanguageCode) {
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [transcript, setTranscript] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastSpokenText, setLastSpokenText] = useState("");
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const isSpeechSupported =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setVoiceState((prev) => (prev === "speaking" ? "idle" : prev));
  }, []);

  const speak = useCallback(
    (text: string, langOverride?: LanguageCode) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      setLastSpokenText(text);

      const utterance = new SpeechSynthesisUtterance(text);
      const targetLang = langOverride || language;
      utterance.lang = targetLang;
      utterance.rate = 0.96;

      const voices = window.speechSynthesis.getVoices();
      const matched =
        voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(targetLang.split("-")[0]));
      if (matched) utterance.voice = matched;

      utterance.onstart = () => setVoiceState("speaking");
      utterance.onend = () => setVoiceState("idle");
      utterance.onerror = () => setVoiceState("idle");
      window.speechSynthesis.speak(utterance);
    },
    [language]
  );

  const repeatLast = useCallback(() => {
    if (lastSpokenText) speak(lastSpokenText);
  }, [lastSpokenText, speak]);

  const startListening = useCallback(async () => {
    setErrorMessage(null);
    stopSpeaking();

    if (!isSpeechSupported) {
      setErrorMessage("Browser voice recognition is unavailable. Use Chrome/Edge or the text input fallback.");
      setVoiceState("error");
      return;
    }

    try {
      setVoiceState("requesting_permission");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
    } catch {
      setErrorMessage("Microphone permission denied. Please allow mic access in your browser settings.");
      setVoiceState("error");
      return;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition: SpeechRecognitionInstance = new SpeechRec();
    recognition.lang = language;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    let finalTranscript = "";
    recognition.onresult = (event: any) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalTranscript += piece;
        else interim += piece;
      }
      setTranscript((finalTranscript || interim).trim());
    };

    recognition.onerror = (event: any) => {
      if (event.error === "no-speech") {
        setErrorMessage("I didn't hear anything. Tap the microphone and speak clearly.");
      } else {
        setErrorMessage(`Voice capture issue (${event.error}). Please try again.`);
      }
      setVoiceState("error");
    };

    recognition.onend = () => {
      if (finalTranscript.trim()) {
        setTranscript(finalTranscript.trim());
        setVoiceState("confirming");
      } else {
        setVoiceState((prev) => (prev === "listening" ? "idle" : prev));
      }
    };

    recognitionRef.current = recognition;
    setTranscript("");
    setVoiceState("listening");
    recognition.start();
  }, [isSpeechSupported, language, stopSpeaking]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
    voiceState,
    setVoiceState,
    transcript,
    setTranscript,
    errorMessage,
    setErrorMessage,
    lastSpokenText,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    repeatLast,
  };
}
