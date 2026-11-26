"use client";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { usePlayerStore } from "@/stores/usePlayerStore";
import {
  Heart,
  ListMusic,
  Maximize2,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import NowPlayingView from "./NowPlayingView";

const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
};

export const PlaybackControls = () => {
  const {
    currentSong,
    isPlaying,
    queue,
    currentIndex,
    isShuffleEnabled,
    repeatMode,
    likedSongIds,
    togglePlay,
    toggleShuffle,
    cycleRepeatMode,
    toggleLikedSong,
    playNext,
    playPrevious,
    setCurrentSong,
  } = usePlayerStore();
  const [volume, setVolume] = useState(70);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [isFullScreenOpen, setIsFullScreenOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = document.querySelector("audio");
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () =>
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", updateDuration);
    audio.addEventListener("durationchange", updateDuration);
    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", updateDuration);
      audio.removeEventListener("durationchange", updateDuration);
    };
  }, []);

  useEffect(() => {
    setCurrentTime(0);
    setDuration(currentSong?.duration ?? 0);
  }, [currentSong]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume / 100;
    }
  }, [isMuted, volume]);

  const handleSeek = (value: number[]) => {
    if (audioRef.current && value[0] !== undefined) {
      audioRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };

  const handleVolumeChange = (value: number[]) => {
    if (value[0] === undefined) return;
    setVolume(value[0]);
    setIsMuted(value[0] === 0);
  };

  return (
    <>
      {isFullScreenOpen && (
        <NowPlayingView
          onClose={() => setIsFullScreenOpen(false)}
          onOpenQueue={() => setIsQueueOpen(true)}
        />
      )}
      {isQueueOpen && (
        <section
          aria-label="Danh sách phát"
          className="fixed bottom-[100px] right-3 z-40 flex max-h-[min(60vh,520px)] w-[min(360px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#181818] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold">Danh sách phát</h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                {queue.length} bài hát
              </p>
            </div>
            <Button
              aria-label="Đóng danh sách phát"
              className="size-8 rounded-full text-zinc-400 hover:text-white"
              onClick={() => setIsQueueOpen(false)}
              size="icon"
              variant="ghost"
            >
              <X className="size-4" />
            </Button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {queue.length === 0 ? (
              <p className="px-3 py-8 text-center text-sm text-zinc-500">
                Chưa có bài hát trong danh sách.
              </p>
            ) : (
              queue.map((song, index) => (
                <button
                  aria-current={index === currentIndex ? "true" : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-white/[0.07] ${
                    index === currentIndex ? "bg-white/[0.06]" : ""
                  }`}
                  key={`${song._id}-${index}`}
                  onClick={() => setCurrentSong(song)}
                  type="button"
                >
                  <img
                    src={song.imageUrl}
                    alt=""
                    className="size-10 rounded-md object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block truncate text-sm font-medium ${
                        index === currentIndex
                          ? "text-emerald-400"
                          : "text-white"
                      }`}
                    >
                      {song.title}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-zinc-500">
                      {song.artist}
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>
        </section>
      )}

      <footer className="relative z-30 h-20 shrink-0 rounded-xl border border-white/[0.08] bg-[#090909] px-3 sm:h-[88px] sm:px-5">
        <div className="mx-auto grid h-full max-w-[1800px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(240px,1.3fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 items-center gap-3">
            {currentSong ? (
              <>
                <img
                  src={currentSong.imageUrl}
                  alt=""
                  className="size-11 shrink-0 rounded-md object-cover sm:size-14"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-white sm:text-sm">
                    {currentSong.title}
                  </p>
                  <p className="mt-1 truncate text-[11px] text-zinc-400 sm:text-xs">
                    {currentSong.artist}
                  </p>
                </div>
                <Button
                  aria-label={
                    likedSongIds.includes(currentSong._id)
                      ? "Bỏ thích bài hát"
                      : "Thích bài hát"
                  }
                  className={`hidden size-8 shrink-0 rounded-full sm:inline-flex ${
                    likedSongIds.includes(currentSong._id)
                      ? "text-emerald-400"
                      : "text-zinc-400 hover:text-white"
                  }`}
                  onClick={() => toggleLikedSong(currentSong._id)}
                  size="icon"
                  variant="ghost"
                >
                  <Heart
                    className="size-4"
                    fill={
                      likedSongIds.includes(currentSong._id)
                        ? "currentColor"
                        : "none"
                    }
                  />
                </Button>
              </>
            ) : (
              <p className="text-xs text-zinc-500">Chọn nhạc để bắt đầu nghe</p>
            )}
          </div>

          <div className="flex min-w-0 flex-col items-center gap-1.5">
            <div className="flex items-center gap-1 sm:gap-3">
              <Button
                aria-label="Phát ngẫu nhiên"
                aria-pressed={isShuffleEnabled}
                className={`hidden size-8 rounded-full sm:inline-flex ${
                  isShuffleEnabled
                    ? "text-emerald-400"
                    : "text-zinc-400 hover:text-white"
                }`}
                onClick={toggleShuffle}
                size="icon"
                variant="ghost"
              >
                <Shuffle className="size-4" />
              </Button>
              <Button
                aria-label="Bài trước"
                className="size-8 rounded-full text-zinc-300 hover:text-white"
                disabled={!currentSong}
                onClick={playPrevious}
                size="icon"
                variant="ghost"
              >
                <SkipBack className="size-4" />
              </Button>
              <Button
                aria-label={isPlaying ? "Tạm dừng" : "Phát"}
                className="size-9 rounded-full bg-white text-black transition-transform hover:scale-105 hover:bg-zinc-200"
                disabled={!currentSong}
                onClick={togglePlay}
                size="icon"
              >
                {isPlaying ? (
                  <Pause className="size-4" />
                ) : (
                  <Play className="ml-0.5 size-4" fill="currentColor" />
                )}
              </Button>
              <Button
                aria-label="Bài tiếp theo"
                className="size-8 rounded-full text-zinc-300 hover:text-white"
                disabled={!currentSong}
                onClick={playNext}
                size="icon"
                variant="ghost"
              >
                <SkipForward className="size-4" />
              </Button>
              <Button
                aria-label={`Chế độ lặp: ${repeatMode}`}
                aria-pressed={repeatMode !== "off"}
                className={`relative hidden size-8 rounded-full sm:inline-flex ${
                  repeatMode !== "off"
                    ? "text-emerald-400"
                    : "text-zinc-400 hover:text-white"
                }`}
                onClick={cycleRepeatMode}
                size="icon"
                variant="ghost"
              >
                <Repeat className="size-4" />
                {repeatMode === "one" && (
                  <span className="absolute -right-0.5 -top-0.5 text-[9px] font-bold">
                    1
                  </span>
                )}
              </Button>
            </div>
            <div className="hidden w-full items-center gap-2 sm:flex">
              <span className="w-9 text-right text-[10px] tabular-nums text-zinc-500">
                {formatTime(currentTime)}
              </span>
              <Slider
                aria-label="Vị trí phát"
                className="group py-2"
                disabled={!currentSong}
                max={Math.max(duration, 1)}
                onValueChange={handleSeek}
                step={1}
                value={[Math.min(currentTime, duration || 0)]}
              />
              <span className="w-9 text-[10px] tabular-nums text-zinc-500">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          <div className="flex min-w-0 items-center justify-end gap-1 sm:gap-2">
            <Button
              aria-label={
                isFullScreenOpen
                  ? "Đóng chế độ toàn màn hình"
                  : "Mở chế độ toàn màn hình"
              }
              aria-pressed={isFullScreenOpen}
              className="size-8 rounded-full text-zinc-400 hover:text-white"
              onClick={() => setIsFullScreenOpen((open) => !open)}
              size="icon"
              variant="ghost"
            >
              <Maximize2 className="size-4" />
            </Button>
            <div className="hidden items-center gap-2 sm:flex">
              <Button
                aria-label={
                  isQueueOpen ? "Đóng danh sách phát" : "Mở danh sách phát"
                }
                aria-pressed={isQueueOpen}
                className={`size-8 rounded-full ${
                  isQueueOpen
                    ? "text-emerald-400"
                    : "text-zinc-400 hover:text-white"
                }`}
                onClick={() => setIsQueueOpen((open) => !open)}
                size="icon"
                variant="ghost"
              >
                <ListMusic className="size-4" />
              </Button>
              <div className="flex w-36 items-center gap-2">
                <Button
                  aria-label={isMuted ? "Bật âm lượng" : "Tắt âm lượng"}
                  className="size-8 rounded-full text-zinc-400 hover:text-white"
                  onClick={() => setIsMuted((muted) => !muted)}
                  size="icon"
                  variant="ghost"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="size-4" />
                  ) : (
                    <Volume2 className="size-4" />
                  )}
                </Button>
                <Slider
                  aria-label="Âm lượng"
                  max={100}
                  onValueChange={handleVolumeChange}
                  step={1}
                  value={[isMuted ? 0 : volume]}
                />
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
