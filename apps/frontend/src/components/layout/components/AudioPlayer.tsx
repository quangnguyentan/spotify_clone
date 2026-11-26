"use client";

import { usePlayerStore } from "@/stores/usePlayerStore";
import { useEffect, useRef } from "react";

const AudioPlayer = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentSong = usePlayerStore((state) => state.currentSong);
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const repeatMode = usePlayerStore((state) => state.repeatMode);
  const playNext = usePlayerStore((state) => state.playNext);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong) {
      audio?.pause();
      return;
    }

    if (audio.getAttribute("src") !== currentSong.audioUrl) {
      audio.src = currentSong.audioUrl;
      audio.currentTime = 0;
    }

    if (isPlaying) {
      if (audio.ended || audio.currentTime >= audio.duration) {
        audio.currentTime = 0;
      }
      void audio.play().catch((error: unknown) => {
        console.error("Audio playback failed", error);
        usePlayerStore.setState({ isPlaying: false });
      });
    } else {
      audio.pause();
    }
  }, [currentSong, isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => {
      if (repeatMode === "one") {
        audio.currentTime = 0;
        void audio.play().catch((error: unknown) => {
          console.error("Audio playback failed", error);
          usePlayerStore.setState({ isPlaying: false });
        });
        return;
      }

      playNext();
    };

    audio.addEventListener("ended", handleEnded);
    return () => audio.removeEventListener("ended", handleEnded);
  }, [playNext, repeatMode]);

  return <audio ref={audioRef} preload="metadata" />;
};

export default AudioPlayer;
