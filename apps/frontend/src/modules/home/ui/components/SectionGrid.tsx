import { Song } from "@/types/song.type";
import { Button } from "@/components/ui/button";
import PlayButton from "./PlayButton";
import SectionGridSkeleton from "./SectionGridSkeleton";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { Heart } from "lucide-react";

type SectionGridProps = {
  title: string;
  songs: Song[];
  isLoading: boolean;
};
const SectionGrid = ({ songs, title, isLoading }: SectionGridProps) => {
  const { playAlbum, likedSongIds, toggleLikedSong } = usePlayerStore();

  if (isLoading) return <SectionGridSkeleton />;

  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-3">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
          {title}
        </h2>
        {songs.length > 1 && (
          <Button
            className="h-8 rounded-full px-3 text-xs text-zinc-400 hover:text-white"
            onClick={() => playAlbum(songs)}
            variant="ghost"
          >
            Phát tất cả
          </Button>
        )}
      </div>

      {songs.length === 0 ? (
        <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-8 text-center text-sm text-zinc-500">
          Chưa có bài hát phù hợp.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
          {songs.map((song) => (
            <div
              key={song._id}
              className="group min-w-0 rounded-xl border border-white/[0.03] bg-white/[0.025] p-3 transition-colors hover:bg-white/[0.08] sm:p-4"
            >
              <div className="relative mb-3">
                <div className="aspect-square overflow-hidden rounded-lg bg-white/[0.04] shadow-lg">
                  <img
                    src={song.imageUrl}
                    alt={song.title}
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <button
                  aria-label={
                    likedSongIds.includes(song._id)
                      ? `Bỏ thích ${song.title}`
                      : `Thích ${song.title}`
                  }
                  className={`absolute right-2 top-2 flex size-8 translate-y-1 items-center justify-center rounded-full bg-black/65 text-white opacity-0 shadow transition-all hover:scale-105 hover:text-emerald-400 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 ${
                    likedSongIds.includes(song._id)
                      ? "translate-y-0 text-emerald-400 opacity-100"
                      : ""
                  }`}
                  onClick={() => toggleLikedSong(song._id)}
                  type="button"
                >
                  <Heart
                    className="size-4"
                    fill={
                      likedSongIds.includes(song._id) ? "currentColor" : "none"
                    }
                  />
                </button>
                <PlayButton song={song} />
              </div>
              <h3 className="truncate text-sm font-semibold text-white">
                {song.title}
              </h3>
              <p className="mt-1 truncate text-xs text-zinc-400">
                {song.artist}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
export default SectionGrid;
