"use client";

import { Button } from "@/components/ui/button";
import { useMusicStore } from "@/stores/useMusicStore";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { Heart, ListMusic, Music2, X } from "lucide-react";
import { useEffect } from "react";

type NowPlayingViewProps = {
  onClose: () => void;
  onOpenQueue: () => void;
};

const NowPlayingView = ({ onClose, onOpenQueue }: NowPlayingViewProps) => {
  const { albums } = useMusicStore();
  const {
    currentSong,
    queue,
    currentIndex,
    likedSongIds,
    toggleLikedSong,
    setCurrentSong,
  } = usePlayerStore();
  const album = albums.find((item) => item._id === currentSong?.albumId);
  const upcoming = queue.slice(currentIndex + 1, currentIndex + 4);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <section
      aria-label="Đang phát toàn màn hình"
      aria-modal="true"
      className="fixed inset-2 bottom-[100px] z-20 overflow-hidden rounded-xl border border-white/10 bg-[#151515] shadow-2xl"
      role="dialog"
    >
      {currentSong && (
        <img
          src={currentSong.imageUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 size-full scale-110 object-cover opacity-25 blur-3xl"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-[#161616]/85 to-[#121212]" />

      <div className="relative flex h-full min-h-0 flex-col">
        <header className="flex shrink-0 items-center justify-between gap-4 px-4 py-3 sm:px-7">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {album?.title ?? "Đang phát"}
            </p>
            <p className="mt-0.5 text-xs text-zinc-400">Chế độ toàn màn hình</p>
          </div>
          <Button
            aria-label="Thoát chế độ toàn màn hình"
            className="size-9 shrink-0 rounded-full bg-black/20 text-white hover:bg-white/15"
            onClick={onClose}
            size="icon"
            variant="ghost"
          >
            <X className="size-5" />
          </Button>
        </header>

        {currentSong ? (
          <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto px-4 pb-5 sm:px-7 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)] lg:items-center lg:gap-10 lg:px-12">
            <section className="flex min-w-0 flex-col items-center justify-center py-2">
              <img
                src={currentSong.imageUrl}
                alt={`${currentSong.title} — ${currentSong.artist}`}
                className="aspect-square w-[min(76vw,38vh)] max-w-[390px] rounded-xl object-cover shadow-2xl sm:w-[min(52vw,43vh)]"
              />
              <div className="mt-5 flex w-full max-w-[390px] items-center gap-3">
                <div className="min-w-0 flex-1">
                  <h1 className="truncate text-xl font-bold sm:text-2xl">
                    {currentSong.title}
                  </h1>
                  <p className="mt-1 truncate text-sm text-zinc-300">
                    {currentSong.artist}
                  </p>
                </div>
                <Button
                  aria-label={
                    likedSongIds.includes(currentSong._id)
                      ? "Bỏ thích bài hát"
                      : "Thích bài hát"
                  }
                  className={`size-10 rounded-full ${
                    likedSongIds.includes(currentSong._id)
                      ? "text-emerald-400"
                      : "text-zinc-300 hover:text-white"
                  }`}
                  onClick={() => toggleLikedSong(currentSong._id)}
                  size="icon"
                  variant="ghost"
                >
                  <Heart
                    className="size-5"
                    fill={
                      likedSongIds.includes(currentSong._id)
                        ? "currentColor"
                        : "none"
                    }
                  />
                </Button>
              </div>
            </section>

            <div className="grid min-h-0 gap-4 lg:grid-rows-[minmax(150px,0.8fr)_minmax(220px,1.2fr)]">
              <section className="rounded-2xl border border-white/[0.08] bg-black/25 p-5 backdrop-blur-md">
                <div className="mb-4 flex items-center gap-2">
                  <Music2 className="size-4 text-emerald-400" />
                  <h2 className="text-sm font-semibold">
                    Người tham gia thực hiện
                  </h2>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center rounded-full bg-white/10">
                    <Music2 className="size-5 text-zinc-300" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {currentSong.artist}
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">Nghệ sĩ chính</p>
                  </div>
                </div>
              </section>

              <section className="flex min-h-0 flex-col rounded-2xl border border-white/[0.08] bg-black/25 p-5 backdrop-blur-md">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <ListMusic className="size-4 shrink-0 text-emerald-400" />
                    <h2 className="truncate text-sm font-semibold">
                      Tiếp theo trong danh sách chờ
                    </h2>
                  </div>
                  <Button
                    className="h-8 shrink-0 rounded-full px-3 text-xs text-zinc-300 hover:text-white"
                    onClick={onOpenQueue}
                    variant="ghost"
                  >
                    Mở danh sách
                  </Button>
                </div>
                <div className="min-h-0 flex-1 space-y-1 overflow-y-auto">
                  {upcoming.length > 0 ? (
                    upcoming.map((song, index) => (
                      <button
                        className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-white/[0.07]"
                        key={`${song._id}-${currentIndex + index + 1}`}
                        onClick={() => setCurrentSong(song)}
                        type="button"
                      >
                        <img
                          src={song.imageUrl}
                          alt=""
                          className="size-11 rounded-md object-cover"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">
                            {song.title}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-zinc-400">
                            {song.artist}
                          </span>
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="flex h-full min-h-24 items-center justify-center text-center text-sm text-zinc-400">
                      Chưa có bài tiếp theo trong danh sách.
                    </p>
                  )}
                </div>
              </section>
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-6 text-center">
            <Music2 className="mb-4 size-10 text-zinc-500" />
            <h1 className="text-xl font-semibold">Chưa có bài hát đang phát</h1>
            <p className="mt-2 text-sm text-zinc-400">
              Chọn một bài hát để mở chế độ này.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default NowPlayingView;
