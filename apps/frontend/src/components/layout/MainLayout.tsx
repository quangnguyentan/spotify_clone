"use client";

import { useEffect } from "react";
import AudioPlayer from "./components/AudioPlayer";
import FriendsActivity from "./components/FriendsActivity";
import LeftSidebar from "./components/LeftSidebar";
import { PlaybackControls } from "./components/PlaybackControls";
import { useMusicStore } from "@/stores/useMusicStore";
import NowPlayingPanel from "./components/NowPlayingPanel";
import { usePathname } from "next/navigation";

const MainLayout = ({ children }: { children: React.ReactNode }) => {
  const fetchAlbums = useMusicStore((state) => state.fetchAlbums);
  const pathname = usePathname();

  useEffect(() => {
    fetchAlbums();
  }, [fetchAlbums]);

  return (
    <div className="flex h-dvh min-h-[480px] flex-col gap-2 bg-[#080808] p-2 text-white">
      <AudioPlayer />
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 md:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[248px_minmax(0,1fr)_286px]">
        <aside className="hidden min-h-0 md:block">
          <LeftSidebar />
        </aside>
        <main className="min-w-0 overflow-hidden rounded-xl border border-white/[0.06] bg-[#121212]">
          {children}
        </main>
        <aside className="hidden min-h-0 xl:block">
          {pathname.startsWith("/albums/") ? (
            <NowPlayingPanel />
          ) : (
            <FriendsActivity />
          )}
        </aside>
      </div>
      <PlaybackControls />
    </div>
  );
};

export default MainLayout;
