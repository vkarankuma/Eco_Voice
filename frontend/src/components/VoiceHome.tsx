import React, { useState } from "react";
import { Mic, MicOff, Square, Send, RotateCcw, MapPin, Sparkles, Keyboard } from "lucide-react";
import { LanguageCode, VoiceTurnResponse } from "../types";
import { useVoiceAssistant } from "../hooks/useVoiceAssistant";
import { sendVoiceQuery } from "../api/client";
import { WasteResultCard } from "./WasteResultCard";

const SUGGESTED_QUESTIONS: Record<LanguageCode, string[]> = {
  "en-IN": [
    "Where should I dispose of a used battery?",
    "Is a plastic milk packet recyclable?",
    "How should I dispose of broken glass?",
    "Can vegetable peels be used for composting?",
  ],
  "hi-IN": [
    "पुरानी मोबाइल बैटरी कहाँ फेंकें?",
    "क्या दूध का प्लास्टिक पैकेट रीसायकल होता है?",
    "टूटा हुआ कांच कैसे फेंकें?",
  ],
  "te-IN": [
    "పాత మొబైల్ బ్యాటరీని ఎక్కడ పారవేయాలి?",
    "పాల ప్యాకెట్ ప్లాస్టిక్ రీసైకిల్ అవుతుందా?",
    "పగిలిన గాజును ఎలా పారవేయాలి?",
  ],
};

interface Props {
  userId: string;
  sessionId: string;
  language: LanguageCode;
  saveHistory: boolean;
  dailySummary: { today_count: number; streak_days: number };
  onLogActivity: (slug: string, label: string) => void;
  onOpenCentres: (wasteType?: string) => void;
  loggedMessage: string | null;
}

export const VoiceHome: React.FC<Props> = ({
  userId,
  sessionId,
  language,
  saveHistory,
  dailySummary,
  onLogActivity,
  onOpenCentres,
  loggedMessage,
}) => {
  const voice = useVoiceAssistant(language);
  const [showTextFallback, setShowTextFallback] = useState(false);
  const [recentTurns, setRecentTurns] = useState<VoiceTurnResponse[]>([]);
  const [activeResult, setActiveResult] = useState<VoiceTurnResponse | null>(null);

  const submitQuery = async (textToSubmit: string) => {
    const clean = textToSubmit.trim();
    if (!clean) return;
    voice.setErrorMessage(null);
    voice.setVoiceState("processing");
    try {
      const response = await sendVoiceQuery({
        user_id: userId,
        session_id: sessionId,
        transcript: clean,
        language_code: language,
        save_history: saveHistory,
      });
      setActiveResult(response);
      setRecentTurns((prev) => [response, ...prev].slice(0, 5));
      voice.speak(response.spoken_response, language);
    } catch (err: any) {
      voice.setErrorMessage(err.message || "Could not reach EcoVoice backend.");
      voice.setVoiceState("error");
    }
  };

  const handleMicPress = () => {
    if (voice.voiceState === "listening") voice.stopListening();
    else if (voice.voiceState === "speaking") voice.stopSpeaking();
    else voice.startListening();
  };

  return (
    <div className="space-y-8">
      <section className="bg-gradient-to-b from-forest-800 to-forest-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl text-center">
        <div className="max-w-xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 bg-white/10 px-3.5 py-1.5 rounded-full text-xs font-medium text-emerald-100">
            <Sparkles className="w-3.5 h-3.5" /> Speak in English, Hindi, Telugu, or Hinglish
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Ask EcoVoice anything about waste.
          </h1>

          <div className="flex flex-col items-center py-4">
            <button
              onClick={handleMicPress}
              aria-label="Speak to EcoVoice"
              className={`w-32 h-32 sm:w-36 sm:h-36 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-emerald-300 ${
                voice.voiceState === "listening"
                  ? "bg-rose-500 scale-105 animate-pulse"
                  : voice.voiceState === "speaking"
                  ? "bg-amber-500"
                  : "bg-emerald-500 hover:bg-emerald-400 hover:scale-105"
              }`}
            >
              {voice.voiceState === "listening" ? (
                <MicOff className="w-14 h-14 text-white" />
              ) : voice.voiceState === "speaking" ? (
                <Square className="w-12 h-12 text-white" />
              ) : (
                <Mic className="w-14 h-14 text-white" />
              )}
            </button>

            <p className="mt-4 text-sm font-medium text-emerald-100">
              {voice.voiceState === "idle" && "Tap the microphone and speak"}
              {voice.voiceState === "requesting_permission" && "Checking microphone permission..."}
              {voice.voiceState === "listening" && "Listening... tap again when done"}
              {voice.voiceState === "confirming" && "Confirm or edit what we heard below"}
              {voice.voiceState === "processing" && "Checking verified Indian waste guidelines..."}
              {voice.voiceState === "speaking" && "Speaking... tap button to stop"}
              {voice.voiceState === "error" && "Tap microphone to try again"}
            </p>

            <div className="flex items-center gap-3 mt-3">
              {voice.voiceState === "speaking" && (
                <button
                  onClick={voice.stopSpeaking}
                  className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Square className="w-3.5 h-3.5" /> Stop Speaking
                </button>
              )}
              {voice.lastSpokenText && voice.voiceState !== "speaking" && (
                <button
                  onClick={voice.repeatLast}
                  className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Repeat Answer
                </button>
              )}
            </div>
          </div>

          {(voice.transcript || voice.voiceState === "confirming" || showTextFallback) && (
            <div className="bg-white text-gray-900 rounded-2xl p-3 flex items-center gap-2 shadow-lg">
              <input
                type="text"
                value={voice.transcript}
                onChange={(e) => voice.setTranscript(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submitQuery(voice.transcript)}
                placeholder="Confirm heard text or type a question..."
                className="flex-1 px-2 py-1.5 text-sm outline-none bg-transparent"
              />
              <button
                onClick={() => submitQuery(voice.transcript)}
                className="bg-forest-800 hover:bg-forest-900 text-white px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" /> Ask
              </button>
            </div>
          )}

          {voice.errorMessage && (
            <p className="text-xs bg-rose-500/20 border border-rose-300/40 text-rose-100 rounded-xl px-4 py-2">
              {voice.errorMessage}
            </p>
          )}

          <button
            onClick={() => setShowTextFallback((v) => !v)}
            className="inline-flex items-center gap-1 text-xs text-emerald-200 hover:text-white hover:underline"
          >
            <Keyboard className="w-3.5 h-3.5" /> {showTextFallback ? "Hide text fallback" : "Can't speak right now? Type instead"}
          </button>
        </div>
      </section>

      {activeResult && (
        <WasteResultCard
          result={activeResult}
          onLogActivity={onLogActivity}
          onOpenCentres={(slug) => onOpenCentres(slug)}
          onRepeatSpeech={voice.repeatLast}
          loggedMessage={loggedMessage}
        />
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-forest-800">Try asking EcoVoice</h2>
        <div className="flex flex-wrap gap-2.5">
          {SUGGESTED_QUESTIONS[language].map((q) => (
            <button
              key={q}
              onClick={() => {
                voice.setTranscript(q);
                submitQuery(q);
              }}
              className="text-left text-sm bg-white border border-emerald-200 hover:border-emerald-500 hover:bg-emerald-50 text-forest-900 px-4 py-2.5 rounded-2xl shadow-sm transition"
            >
              “{q}”
            </button>
          ))}
        </div>
      </section>

      <div className="grid md:grid-cols-3 gap-5">
        <button
          onClick={() => onOpenCentres("e_waste")}
          className="text-left bg-white border border-emerald-100 hover:border-emerald-400 rounded-2xl p-5 shadow-sm transition flex flex-col justify-between"
        >
          <div className="flex items-center gap-2 text-emerald-700 font-semibold">
            <MapPin className="w-5 h-5" /> Nearby Collection Centres
          </div>
          <p className="text-xs text-gray-600 mt-2">Locate e-waste & battery drop-off options via GPS or PIN code.</p>
        </button>

        <div className="bg-white border border-emerald-100 rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-semibold uppercase text-emerald-700">Today's Segregation</div>
          <div className="mt-2 flex items-baseline gap-4">
            <div>
              <span className="text-2xl font-bold text-forest-900">{dailySummary.today_count}</span>
              <span className="text-xs text-gray-500 ml-1">items logged</span>
            </div>
            <div>
              <span className="text-2xl font-bold text-emerald-600">{dailySummary.streak_days}</span>
              <span className="text-xs text-gray-500 ml-1">day streak</span>
            </div>
          </div>
          <p className="text-[11px] text-gray-400 mt-2">Self-reported household activity</p>
        </div>

        <div className="bg-white border border-emerald-100 rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-semibold uppercase text-emerald-700">Recent Conversations</div>
          {recentTurns.length === 0 ? (
            <p className="text-xs text-gray-500 mt-2">Your voice checks from this session appear here.</p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {recentTurns.slice(0, 3).map((t, idx) => (
                <li key={idx} className="text-xs text-gray-700 truncate">
                  • <strong>{t.identified_item}:</strong> {t.classification?.category_name || "Clarification"}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
