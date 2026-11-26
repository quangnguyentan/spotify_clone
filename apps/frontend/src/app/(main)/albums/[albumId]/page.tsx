"use client";

import Topbar from "@/components/Topbar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useMusicStore } from "@/stores/useMusicStore";
import { usePlayerStore } from "@/stores/usePlayerStore";
import {
  Clock3,
  Heart,
  ListPlus,
  LoaderCircle,
  Pause,
  Play,
  Shuffle,
} from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import toast from "react-hot-toast";

const formatDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
};

const AlbumPage = () => {
  const params = useParams<{ albumId: string }>();
  const albumId = params.albumId;
  const { fetchAlbumById, currentAlbum, isLoading, error } = useMusicStore();
  const {
    currentSong,
    isPlaying,
    isShuffleEnabled,
    likedSongIds,
    playAlbum,
    togglePlay,
    toggleShuffle,
    addToQueue,
    toggleLikedSong,
  } = usePlayerStore();
  const album = currentAlbum?._id === albumId ? currentAlbum : null;
  const albumSongs = album?.songs ?? [];
  const isAlbumActive = albumSongs.some(
    (song) => song._id === currentSong?._id,
  );
  const totalDuration = albumSongs.reduce(
    (total, song) => total + song.duration,
    0,
  );

  useEffect(() => {
    if (albumId) fetchAlbumById(albumId);
  }, [albumId, fetchAlbumById]);

  const handlePlayAlbum = () => {
    if (albumSongs.length === 0) return;
    if (isAlbumActive) {
      togglePlay();
    } else {
      playAlbum(albumSongs, 0);
    }
  };

  const handleShuffleAlbum = () => {
    if (albumSongs.length === 0) return;
    const startIndex = isShuffleEnabled
      ? 0
      : Math.floor(Math.random() * albumSongs.length);
    toggleShuffle();
    playAlbum(albumSongs, startIndex);
  };

  const handleAddToQueue = () => {
    if (albumSongs.length === 0) return;
    const addedCount = addToQueue(albumSongs);
    toast.success(
      addedCount
        ? `Đã thêm ${addedCount} bài vào danh sách chờ`
        : "Album đã có trong danh sách chờ",
    );
  };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <Topbar />
      <ScrollArea className="min-h-0 flex-1">
        {album ? (
          <div className="relative min-h-full overflow-hidden">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-[440px] bg-[radial-gradient(ellipse_at_top,rgba(49,120,82,0.42),transparent_72%)]"
              aria-hidden="true"
            />
            <div className="relative">
              <section className="flex flex-col items-center gap-6 px-5 pb-7 pt-7 sm:flex-row sm:items-end sm:px-8 sm:pt-10">
                <img
                  src={album.imageUrl}
                  alt={album.title}
                  className="size-44 shrink-0 rounded-xl object-cover shadow-2xl sm:size-52 xl:size-60"
                />
                <div className="min-w-0 text-center sm:text-left">
                  <p className="text-xs font-semibold uppercase tracking-wide text-zinc-300">
                    Album
                  </p>
                  <h1 className="mt-2 break-words text-3xl font-extrabold tracking-tight sm:text-5xl xl:text-6xl">
                    {album.title}
                  </h1>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-zinc-300 sm:justify-start">
                    <span className="font-semibold text-white">
                      {album.artist}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{album.releaseYear}</span>
                    <span aria-hidden="true">·</span>
                    <span>{albumSongs.length} bài hát</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDuration(totalDuration)}</span>
                  </div>
                </div>
              </section>

              <section className="px-5 pb-5 sm:px-8">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    aria-label={
                      isAlbumActive && isPlaying
                        ? "Tạm dừng album"
                        : "Phát album"
                    }
                    className="size-14 rounded-full bg-emerald-400 text-black shadow-lg shadow-emerald-950/30 transition-transform hover:scale-105 hover:bg-emerald-300"
                    disabled={albumSongs.length === 0}
                    onClick={handlePlayAlbum}
                    size="icon"
                  >
                    {isAlbumActive && isPlaying ? (
                      <Pause className="size-6" fill="currentColor" />
                    ) : (
                      <Play className="ml-0.5 size-6" fill="currentColor" />
                    )}
                  </Button>
                  <Button
                    aria-label="Phát album ngẫu nhiên"
                    aria-pressed={isShuffleEnabled}
                    className={`size-10 rounded-full ${
                      isShuffleEnabled
                        ? "text-emerald-400"
                        : "text-zinc-300 hover:text-white"
                    }`}
                    disabled={albumSongs.length === 0}
                    onClick={handleShuffleAlbum}
                    size="icon"
                    variant="ghost"
                  >
                    <Shuffle className="size-5" />
                  </Button>
                  <Button
                    aria-label="Thêm album vào danh sách chờ"
                    className="size-10 rounded-full text-zinc-300 hover:text-white"
                    disabled={albumSongs.length === 0}
                    onClick={handleAddToQueue}
                    size="icon"
                    variant="ghost"
                  >
                    <ListPlus className="size-5" />
                  </Button>
                </div>
              </section>

              <section className="px-3 pb-10 sm:px-6">
                <div className="grid grid-cols-[24px_minmax(0,1fr)_32px_42px] items-center gap-3 border-b border-white/[0.08] px-3 py-2 text-xs text-zinc-500 sm:grid-cols-[32px_minmax(0,1fr)_minmax(100px,0.55fr)_40px_64px] sm:gap-4 sm:px-4">
                  <span>#</span>
                  <span>Tiêu đề</span>
                  <span className="hidden sm:block">Ngày thêm</span>
                  <span aria-hidden="true" />
                  <Clock3 className="ml-auto size-4" />
                </div>

                <div className="mt-2 space-y-1">
                  {albumSongs.map((song, index) => {
                    const isCurrentSong = currentSong?._id === song._id;
                    const isSongPlaying = isCurrentSong && isPlaying;
                    const addedDate = new Date(song.createdAt);
                    return (
                      <div
                        className={`group grid grid-cols-[24px_minmax(0,1fr)_32px_42px] items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-white/[0.07] sm:grid-cols-[32px_minmax(0,1fr)_minmax(100px,0.55fr)_40px_64px] sm:gap-4 sm:px-4 ${
                          isCurrentSong ? "bg-white/[0.04]" : ""
                        }`}
                        key={song._id}
                      >
                        <button
                          aria-label={
                            isSongPlaying
                              ? `Tạm dừng ${song.title}`
                              : `Phát ${song.title}`
                          }
                          className={`flex size-7 items-center justify-center ${
                            isCurrentSong
                              ? "text-emerald-400"
                              : "text-zinc-400 group-hover:text-white"
                          }`}
                          onClick={() => {
                            if (isCurrentSong) togglePlay();
                            else playAlbum(albumSongs, index);
                          }}
                          type="button"
                        >
                          {isSongPlaying ? (
                            <Pause className="size-4" fill="currentColor" />
                          ) : isCurrentSong ? (
                            <Play className="size-4" fill="currentColor" />
                          ) : (
                            <>
                              <span className="group-hover:hidden">
                                {index + 1}
                              </span>
                              <Play
                                className="hidden size-4 group-hover:block"
                                fill="currentColor"
                              />
                            </>
                          )}
                        </button>

                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={song.imageUrl}
                            alt=""
                            className="size-10 shrink-0 rounded-md object-cover"
                          />
                          <div className="min-w-0">
                            <p
                              className={`truncate text-sm font-medium ${
                                isCurrentSong
                                  ? "text-emerald-400"
                                  : "text-white"
                              }`}
                            >
                              {song.title}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-zinc-500">
                              {song.artist}
                            </p>
                          </div>
                        </div>

                        <span className="hidden truncate text-xs text-zinc-500 sm:block">
                          {Number.isNaN(addedDate.getTime())
                            ? "—"
                            : addedDate.toLocaleDateString("vi-VN")}
                        </span>
                        <Button
                          aria-label={
                            likedSongIds.includes(song._id)
                              ? `Bỏ thích ${song.title}`
                              : `Thích ${song.title}`
                          }
                          className={`size-8 rounded-full opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 ${
                            likedSongIds.includes(song._id)
                              ? "text-emerald-400 opacity-100"
                              : "text-zinc-400 hover:text-white"
                          }`}
                          onClick={() => toggleLikedSong(song._id)}
                          size="icon"
                          variant="ghost"
                        >
                          <span className="sr-only">
                            {likedSongIds.includes(song._id)
                              ? "Bỏ thích"
                              : "Thích"}
                          </span>
                          <Heart
                            className="size-4"
                            fill={
                              likedSongIds.includes(song._id)
                                ? "currentColor"
                                : "none"
                            }
                          />
                        </Button>
                        <span className="text-right text-xs tabular-nums text-zinc-400">
                          {formatDuration(song.duration)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          </div>
        ) : (
          <div className="flex min-h-full flex-col items-center justify-center gap-3 px-6 text-center">
            {isLoading ? (
              <LoaderCircle className="size-8 animate-spin text-emerald-400" />
            ) : (
              <p className="text-sm text-zinc-400">
                {error ?? "Không tìm thấy album này."}
              </p>
            )}
          </div>
        )}
      </ScrollArea>
    </div>
  );
};

export default AlbumPage;
