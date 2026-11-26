"use client";

import Topbar from "@/components/Topbar";
import { ScrollArea } from "@/components/ui/scroll-area";
import FeaturedSection from "@/modules/home/ui/components/FeaturedSection";
import SectionGrid from "@/modules/home/ui/components/SectionGrid";
import { useMusicStore } from "@/stores/useMusicStore";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { Album } from "@/types/album.type";
import { SearchX } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type HomeFilter = "all" | "songs" | "albums" | "liked";

const HomePage = () => {
  const {
    albums,
    isLoading,
    madeForYouSongs,
    featuredSongs,
    trendingSongs,
    fetchFeaturedSongs,
    fetchMadeForYouSongs,
    fetchTrendingSongs,
  } = useMusicStore();
  const { initializeQueue, likedSongIds } = usePlayerStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<HomeFilter>("all");

  useEffect(() => {
    fetchFeaturedSongs();
    fetchMadeForYouSongs();
    fetchTrendingSongs();
  }, [fetchFeaturedSongs, fetchMadeForYouSongs, fetchTrendingSongs]);

  useEffect(() => {
    const songs = [...featuredSongs, ...madeForYouSongs, ...trendingSongs];
    if (songs.length > 0) {
      initializeQueue(
        Array.from(new Map(songs.map((song) => [song._id, song])).values()),
      );
    }
  }, [featuredSongs, initializeQueue, madeForYouSongs, trendingSongs]);

  const allSongs = useMemo(
    () =>
      Array.from(
        new Map(
          [...featuredSongs, ...madeForYouSongs, ...trendingSongs].map(
            (song) => [song._id, song],
          ),
        ).values(),
      ),
    [featuredSongs, madeForYouSongs, trendingSongs],
  );
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase();
  const matchingSongs = allSongs.filter((song) =>
    `${song.title} ${song.artist}`
      .toLocaleLowerCase()
      .includes(normalizedQuery),
  );
  const matchingAlbums = albums.filter((album: Album) =>
    `${album.title} ${album.artist}`
      .toLocaleLowerCase()
      .includes(normalizedQuery),
  );
  const isSearching = normalizedQuery.length > 0;
  const visibleSongs =
    filter === "liked"
      ? matchingSongs.filter((song) => likedSongIds.includes(song._id))
      : matchingSongs;
  const showSongResults = filter !== "albums";
  const showAlbumResults = filter === "all" || filter === "albums";
  const hasResults =
    (showSongResults && visibleSongs.length > 0) ||
    (showAlbumResults && matchingAlbums.length > 0);

  const filters: { id: HomeFilter; label: string }[] = [
    { id: "all", label: "Tất cả" },
    { id: "songs", label: "Bài hát" },
    { id: "albums", label: "Album" },
    { id: "liked", label: "Đã thích" },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <Topbar searchValue={searchQuery} onSearchChange={setSearchQuery} />
      <ScrollArea className="min-h-0 flex-1">
        <div className="relative min-h-full overflow-hidden">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(42,120,76,0.2),transparent_68%)]"
            aria-hidden="true"
          />
          <div className="relative space-y-8 px-4 pb-10 pt-5 sm:px-7 sm:pt-7">
            <div className="flex flex-wrap gap-2" aria-label="Bộ lọc nội dung">
              {filters.map((item) => (
                <button
                  aria-pressed={filter === item.id}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    filter === item.id
                      ? "bg-white text-black"
                      : "bg-white/[0.08] text-zinc-200 hover:bg-white/[0.14]"
                  }`}
                  key={item.id}
                  onClick={() => setFilter(item.id)}
                  type="button"
                >
                  {item.label}
                </button>
              ))}
            </div>

            {!isSearching && filter !== "albums" && filter !== "liked" && (
              <>
                <section>
                  <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="mb-1 text-xs font-medium uppercase tracking-[0.18em] text-emerald-300">
                        Nghe tiếp nhé
                      </p>
                      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        Khám phá âm nhạc
                      </h1>
                    </div>
                    <p className="max-w-md text-sm text-zinc-400">
                      Những giai điệu được chọn dành riêng cho bạn.
                    </p>
                  </div>
                  <FeaturedSection />
                </section>

                <SectionGrid
                  title="Có thể bạn sẽ thích"
                  songs={madeForYouSongs}
                  isLoading={isLoading}
                />
                <SectionGrid
                  title="Đang thịnh hành"
                  songs={trendingSongs}
                  isLoading={isLoading}
                />
              </>
            )}

            {(isSearching || filter === "songs" || filter === "liked") &&
              showSongResults &&
              (visibleSongs.length > 0 ||
                (!isSearching && filter === "songs")) && (
                <SectionGrid
                  title={
                    filter === "liked"
                      ? "Bài hát đã thích"
                      : isSearching
                        ? "Kết quả bài hát"
                        : "Tất cả bài hát"
                  }
                  songs={visibleSongs}
                  isLoading={isLoading}
                />
              )}

            {(isSearching || filter === "albums" || filter === "all") &&
              showAlbumResults &&
              matchingAlbums.length > 0 && (
                <AlbumGrid
                  albums={matchingAlbums}
                  title={isSearching ? "Kết quả album" : "Album dành cho bạn"}
                />
              )}

            {(filter === "albums" || filter === "liked" || isSearching) &&
              !hasResults && (
                <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 text-center">
                  <SearchX className="mb-3 size-8 text-zinc-500" />
                  <h2 className="text-lg font-semibold">
                    Không tìm thấy kết quả
                  </h2>
                  <p className="mt-1 max-w-sm text-sm text-zinc-400">
                    Thử một từ khóa khác để tìm bài hát hoặc album.
                  </p>
                </div>
              )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
};

const AlbumGrid = ({ albums, title }: { albums: Album[]; title: string }) => (
  <section>
    <div className="mb-4 flex items-end justify-between gap-3">
      <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
      <span className="text-xs text-zinc-500">{albums.length} album</span>
    </div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
      {albums.map((album) => (
        <Link
          href={`/albums/${album._id}`}
          key={album._id}
          className="group min-w-0 rounded-xl bg-white/[0.035] p-3 transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <img
            src={album.imageUrl}
            alt=""
            className="mb-3 aspect-square w-full rounded-lg object-cover shadow-lg transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <h3 className="truncate text-sm font-semibold text-white">
            {album.title}
          </h3>
          <p className="mt-1 truncate text-xs text-zinc-400">{album.artist}</p>
        </Link>
      ))}
    </div>
  </section>
);

export default HomePage;
