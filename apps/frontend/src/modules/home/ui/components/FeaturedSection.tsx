import { useMusicStore } from "@/stores/useMusicStore";
import FeaturedGridSkeleton from "@/components/skeletons/FeaturedGridSkeleton";
import PlayButton from "./PlayButton";

const FeaturedSection = () => {
  const { isLoading, featuredSongs, error } = useMusicStore();

  if (isLoading) return <FeaturedGridSkeleton />;

  if (error) return <p className="text-red-500 mb-4 text-lg">{error}</p>;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {featuredSongs.map((song) => (
        <div
          key={song._id}
          className="group relative flex min-w-0 items-center overflow-hidden rounded-xl border border-white/[0.04] bg-white/[0.06] transition-colors hover:bg-white/[0.12]"
        >
          <img
            src={song.imageUrl}
            alt={song.title}
            className="size-16 shrink-0 object-cover sm:size-[72px]"
          />
          <div className="min-w-0 flex-1 px-4 py-3">
            <p className="truncate text-sm font-semibold text-white">
              {song.title}
            </p>
            <p className="mt-1 truncate text-xs text-zinc-400">{song.artist}</p>
          </div>
          <PlayButton song={song} />
        </div>
      ))}
    </div>
  );
};
export default FeaturedSection;
