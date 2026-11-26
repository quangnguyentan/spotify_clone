import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Song } from "@/types/song.type";
import { useChatStore } from "./useChatStore";

type RepeatMode = "off" | "all" | "one";

interface PlayerStore {
  currentSong: Song | null;
  isPlaying: boolean;
  queue: Song[];
  currentIndex: number;
  isShuffleEnabled: boolean;
  repeatMode: RepeatMode;
  likedSongIds: string[];

  initializeQueue: (songs: Song[]) => void;
  playAlbum: (songs: Song[], startIndex?: number) => void;
  addToQueue: (songs: Song[]) => number;
  setCurrentSong: (song: Song | null) => void;
  togglePlay: () => void;
  toggleShuffle: () => void;
  cycleRepeatMode: () => void;
  toggleLikedSong: (songId: string) => void;
  playNext: () => void;
  playPrevious: () => void;
}

const updateActivity = (activity: string) => {
  const { socket, isConnected } = useChatStore.getState();
  if (isConnected) {
    socket.emit("update_activity", { activity });
  }
};

export const usePlayerStore = create<PlayerStore>()(
  persist(
    (set, get) => ({
      currentSong: null,
      isPlaying: false,
      queue: [],
      currentIndex: -1,
      isShuffleEnabled: false,
      repeatMode: "off",
      likedSongIds: [],

      initializeQueue: (songs) => {
        const currentSong = get().currentSong;
        const currentIndex = currentSong
          ? songs.findIndex((song) => song._id === currentSong._id)
          : -1;

        set({
          queue: songs,
          currentSong: currentIndex >= 0 ? currentSong : (songs[0] ?? null),
          currentIndex:
            currentIndex >= 0 ? currentIndex : songs.length ? 0 : -1,
        });
      },

      playAlbum: (songs, startIndex = 0) => {
        if (songs.length === 0 || !songs[startIndex]) return;

        const song = songs[startIndex];
        updateActivity(`Playing ${song.title} by ${song.artist}`);
        set({
          queue: songs,
          currentSong: song,
          currentIndex: startIndex,
          isPlaying: true,
        });
      },

      addToQueue: (songs) => {
        const { queue } = get();
        const queuedIds = new Set(queue.map((song) => song._id));
        const newSongs = songs.filter((song) => {
          if (queuedIds.has(song._id)) return false;
          queuedIds.add(song._id);
          return true;
        });

        if (newSongs.length > 0) {
          set({ queue: [...queue, ...newSongs] });
        }
        return newSongs.length;
      },

      setCurrentSong: (song) => {
        if (!song) return;

        updateActivity(`Playing ${song.title} by ${song.artist}`);

        const songIndex = get().queue.findIndex(
          (item) => item._id === song._id,
        );
        set({
          currentSong: song,
          isPlaying: true,
          currentIndex: songIndex !== -1 ? songIndex : get().currentIndex,
        });
      },

      togglePlay: () => {
        const willStartPlaying = !get().isPlaying;
        const currentSong = get().currentSong;
        updateActivity(
          willStartPlaying && currentSong
            ? `Playing ${currentSong.title} by ${currentSong.artist}`
            : "Idle",
        );

        set({ isPlaying: willStartPlaying });
      },

      toggleShuffle: () =>
        set((state) => ({ isShuffleEnabled: !state.isShuffleEnabled })),

      cycleRepeatMode: () =>
        set((state) => ({
          repeatMode:
            state.repeatMode === "off"
              ? "all"
              : state.repeatMode === "all"
                ? "one"
                : "off",
        })),

      toggleLikedSong: (songId) =>
        set((state) => ({
          likedSongIds: state.likedSongIds.includes(songId)
            ? state.likedSongIds.filter((id) => id !== songId)
            : [...state.likedSongIds, songId],
        })),

      playNext: () => {
        const { currentIndex, queue, isShuffleEnabled, repeatMode } = get();
        if (queue.length === 0) {
          set({ isPlaying: false });
          return;
        }

        let nextIndex = currentIndex + 1;
        if (isShuffleEnabled && queue.length > 1) {
          const candidates = queue
            .map((_, index) => index)
            .filter((index) => index !== currentIndex);
          nextIndex = candidates[Math.floor(Math.random() * candidates.length)];
        } else if (nextIndex >= queue.length && repeatMode === "all") {
          nextIndex = 0;
        }

        if (nextIndex < queue.length) {
          const nextSong = queue[nextIndex];
          updateActivity(`Playing ${nextSong.title} by ${nextSong.artist}`);
          set({
            currentSong: nextSong,
            currentIndex: nextIndex,
            isPlaying: true,
          });
        } else {
          set({ isPlaying: false });
          updateActivity("Idle");
        }
      },

      playPrevious: () => {
        const { currentIndex, queue } = get();
        const previousIndex = currentIndex - 1;
        if (previousIndex < 0) return;

        const previousSong = queue[previousIndex];
        updateActivity(
          `Playing ${previousSong.title} by ${previousSong.artist}`,
        );
        set({
          currentSong: previousSong,
          currentIndex: previousIndex,
          isPlaying: true,
        });
      },
    }),
    {
      name: "music-player-preferences",
      partialize: (state) => ({
        isShuffleEnabled: state.isShuffleEnabled,
        repeatMode: state.repeatMode,
        likedSongIds: state.likedSongIds,
      }),
    },
  ),
);
