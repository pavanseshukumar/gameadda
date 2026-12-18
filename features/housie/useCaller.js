"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Reads calls out with the device's own speech synthesis, preferring an Indian
 * English voice. `say(text)` cancels anything still being read, so a fast pace
 * never queues up a backlog. Does nothing where speech isn't available.
 */
export function useCaller(enabled) {
  const voiceRef = useRef(null);

  useEffect(() => {
    if (!enabled || typeof window === "undefined" || !window.speechSynthesis) return;
    const pick = () => {
      const voices = window.speechSynthesis.getVoices();
      voiceRef.current =
        voices.find((v) => v.lang === "en-IN") ?? voices.find((v) => v.lang?.startsWith("en-GB")) ?? voices.find((v) => v.lang?.startsWith("en")) ?? null;
    };
    pick();
    window.speechSynthesis.addEventListener?.("voiceschanged", pick);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", pick);
      window.speechSynthesis.cancel();
    };
  }, [enabled]);

  return useCallback(
    (text) => {
      if (!enabled || typeof window === "undefined" || !window.speechSynthesis) return;
      const utterance = new SpeechSynthesisUtterance(text);
      if (voiceRef.current) utterance.voice = voiceRef.current;
      utterance.lang = voiceRef.current?.lang ?? "en-IN";
      utterance.rate = 0.95;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    },
    [enabled],
  );
}
