"use client";

import { useMusicStore } from "@/stores/useMusicStore";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { Heart, ListMusic, Music2 } from "lucide-react";

const NowPlayingPanel = () => {
  const { albums, currentAlbum } = useMusicStore();
  const {
    currentSong,
    queue,
    currentIndex,
    likedSongIds,
    toggleLikedSong,
    setCurrentSong,
  } = usePlayerStore();
  const album =
    albums.find((item) => item._id === currentSong?.albumId) ?? currentAlbum;
  const upcoming = queue.slice(currentIndex + 1, currentIndex + 4);

  return (
    <aside className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-white/[0.06] bg-[#121212]">
      <header className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-4">
        <Music2 className="size-4 text-emerald-400" />
        <h2 className="truncate text-sm font-semibold">Đang phát</h2>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {currentSong ? (
          <>
            <img
              src={currentSong.imageUrl}
              alt=""
              className="aspect-square w-full rounded-lg object-cover shadow-xl"
            />
            <div className="mt-4 flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-lg font-bold">
                  {currentSong.title}
                </h3>
                <p className="mt-1 truncate text-sm text-zinc-400">
                  {currentSong.artist}
                </p>
              </div>
              <button
                aria-label={
                  likedSongIds.includes(currentSong._id)
                    ? "Bỏ thích bài hát"
                    : "Thích bài hát"
                }
                className={`mt-1 flex size-9 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/[0.08] ${
                  likedSongIds.includes(currentSong._id)
                    ? "text-emerald-400"
                    : "text-zinc-400 hover:text-white"
                }`}
                onClick={() => toggleLikedSong(currentSong._id)}
                type="button"
              >
                <Heart
                  className="size-5"
                  fill={
                    likedSongIds.includes(currentSong._id)
                      ? "currentColor"
                      : "none"
                  }
                />
              </button>
            </div>
            {album && (
              <p className="mt-1 truncate text-xs text-zinc-500">
                Album · {album.title}
              </p>
            )}

            <section className="mt-5 rounded-xl bg-white/[0.07] p-4">
              <h3 className="text-sm font-semibold">Lời bài hát</h3>
              {currentSong.lyrics?.trim() ? (
                <p className="mt-3 line-clamp-5 whitespace-pre-line text-sm leading-6 text-zinc-300">
                  {currentSong.lyrics.trim()}
                </p>
              ) : (
                <p className="mt-3 text-sm leading-6 text-zinc-400">
                  Chưa có lời bài hát cho bản nhạc này.
                </p>
              )}
            </section>
          </>
        ) : (
          <div className="flex h-full min-h-64 flex-col items-center justify-center text-center">
            {album?.imageUrl ? (
              <img
                src={album.imageUrl}
                alt=""
                className="mb-4 aspect-square w-full rounded-lg object-cover"
              />
            ) : (
              <div className="mb-4 flex aspect-square w-full items-center justify-center rounded-lg bg-white/[0.05]">
                <Music2 className="size-10 text-zinc-600" />
              </div>
            )}
            <h3 className="font-semibold">
              {album?.title ?? "Chưa có bài hát"}
            </h3>
            <p className="mt-1 text-sm text-zinc-500">
              Chọn một bài hát để xem thông tin đang phát.
            </p>
          </div>
        )}

        <section className="mt-5">
          <div className="mb-3 flex items-center gap-2">
            <ListMusic className="size-4 text-zinc-400" />
            <h3 className="text-sm font-semibold">Tiếp theo</h3>
          </div>
          {upcoming.length > 0 ? (
            <div className="space-y-1">
              {upcoming.map((song, index) => (
                <button
                  className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-white/[0.06]"
                  key={`${song._id}-${currentIndex + index + 1}`}
                  onClick={() => setCurrentSong(song)}
                  type="button"
                >
                  <img
                    src={song.imageUrl}
                    alt=""
                    className="size-10 rounded object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
                      {song.title}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-zinc-500">
                      {song.artist}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="rounded-lg bg-white/[0.04] px-3 py-4 text-xs text-zinc-500">
              Chưa có bài hát tiếp theo trong danh sách.
            </p>
          )}
        </section>
      </div>
    </aside>
  );
};

export default NowPlayingPanel;
