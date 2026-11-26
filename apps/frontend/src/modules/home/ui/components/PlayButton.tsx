import { Button } from "@/components/ui/button";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { Song } from "@/types/song.type";
import { Pause, Play } from "lucide-react";

const PlayButton = ({ song }: { song: Song }) => {
  const { currentSong, isPlaying, setCurrentSong, togglePlay } =
    usePlayerStore();
  const isCurrentSong = currentSong?._id === song._id;

  const handlePlay = () => {
    if (isCurrentSong) togglePlay();
    else setCurrentSong(song);
  };

  return (
    <Button
      aria-label={
        isCurrentSong && isPlaying
          ? `Tạm dừng ${song.title}`
          : `Phát ${song.title}`
      }
      size="icon"
      onClick={handlePlay}
      className={`absolute bottom-3 right-3 translate-y-1 rounded-full bg-emerald-400 text-black opacity-0 shadow-xl transition-all hover:scale-105 hover:bg-emerald-300 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 ${
        isCurrentSong ? "translate-y-0 opacity-100" : ""
      }`}
    >
      {isCurrentSong && isPlaying ? (
        <Pause className="size-5" />
      ) : (
        <Play className="ml-0.5 size-5" fill="currentColor" />
      )}
    </Button>
  );
};
export default PlayButton;
