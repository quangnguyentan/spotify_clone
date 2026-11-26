"use client";

import PlaylistSkeleton from "@/components/skeletons/PlaylistSkeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useMusicStore } from "@/stores/useMusicStore";
import { SignedIn } from "@clerk/clerk-react";
import { Home, Library, MessageCircle, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";

const LeftSidebar = () => {
  const pathname = usePathname();
  const { albums, isLoading } = useMusicStore();
  const [libraryQuery, setLibraryQuery] = useState("");

  const visibleAlbums = useMemo(() => {
    const query = libraryQuery.trim().toLocaleLowerCase();
    if (!query) return albums;
    return albums.filter((album) =>
      `${album.title} ${album.artist}`.toLocaleLowerCase().includes(query),
    );
  }, [albums, libraryQuery]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <nav className="rounded-xl border border-white/[0.06] bg-[#121212] p-3">
        <Link
          href="/"
          aria-current={pathname === "/" ? "page" : undefined}
          className={`flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors hover:bg-white/[0.07] ${
            pathname === "/" ? "text-white" : "text-zinc-400 hover:text-white"
          }`}
        >
          <Home className="size-5 shrink-0" />
          <span>Trang chủ</span>
        </Link>
        <SignedIn>
          <Link
            href="/chat"
            aria-current={pathname === "/chat" ? "page" : undefined}
            className={`mt-1 flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors hover:bg-white/[0.07] ${
              pathname === "/chat"
                ? "text-white"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <MessageCircle className="size-5 shrink-0" />
            <span>Tin nhắn</span>
          </Link>
        </SignedIn>
      </nav>

      <section className="flex min-h-0 flex-1 flex-col rounded-xl border border-white/[0.06] bg-[#121212] p-3">
        <div className="mb-3 flex items-center justify-between gap-2 px-1">
          <div className="flex min-w-0 items-center gap-2 text-zinc-300">
            <Library className="size-5 shrink-0" />
            <h2 className="truncate text-sm font-semibold">Thư viện</h2>
          </div>
          <span className="rounded-full bg-white/[0.07] px-2 py-1 text-xs text-zinc-400">
            {albums.length}
          </span>
        </div>

        <label className="mb-3 flex h-9 items-center gap-2 rounded-lg bg-white/[0.06] px-3 text-zinc-400 focus-within:ring-1 focus-within:ring-white/30">
          <Search className="size-4 shrink-0" />
          <input
            aria-label="Tìm trong thư viện"
            className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-zinc-500"
            onChange={(event) => setLibraryQuery(event.target.value)}
            placeholder="Tìm album"
            value={libraryQuery}
          />
        </label>

        <ScrollArea className="min-h-0 flex-1">
          <div className="space-y-1 pr-2">
            {isLoading && albums.length === 0 ? (
              <PlaylistSkeleton />
            ) : visibleAlbums.length > 0 ? (
              visibleAlbums.map((album) => (
                <Link
                  href={`/albums/${album._id}`}
                  key={album._id}
                  className="group flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-white/[0.07]"
                >
                  <img
                    src={album.imageUrl}
                    alt=""
                    className="size-11 shrink-0 rounded-md object-cover shadow-md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-100">
                      {album.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-zinc-500">
                      Album · {album.artist}
                    </p>
                  </div>
                </Link>
              ))
            ) : (
              <p className="px-2 py-6 text-center text-xs text-zinc-500">
                Không tìm thấy album
              </p>
            )}
          </div>
        </ScrollArea>
      </section>
    </div>
  );
};

export default LeftSidebar;
