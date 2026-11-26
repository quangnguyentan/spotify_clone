"use client";

import SignInOAuthButtons from "@/components/SignInOAuthButtons";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/useAuthStore";
import { SignedIn, SignedOut, UserButton } from "@clerk/clerk-react";
import { LayoutDashboard, Search, X } from "lucide-react";
import Link from "next/link";

type TopbarProps = {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
};

const Topbar = ({ searchValue = "", onSearchChange }: TopbarProps) => {
  const { isAdmin } = useAuthStore();

  return (
    <header className="sticky top-0 z-30 flex min-h-16 items-center gap-3 border-b border-white/[0.04] bg-[#121212]/90 px-4 backdrop-blur-xl sm:px-6">
      <Link
        href="/"
        aria-label="Về trang chủ"
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform hover:scale-105"
      >
        <img src="/spotify.png" className="size-7" alt="" />
      </Link>

      {onSearchChange && (
        <label className="group flex h-11 min-w-0 max-w-xl flex-1 items-center gap-3 rounded-full border border-transparent bg-[#242424] px-4 text-zinc-400 transition-colors hover:bg-[#2b2b2b] focus-within:border-white/30 focus-within:bg-[#2b2b2b]">
          <Search className="size-5 shrink-0" />
          <input
            aria-label="Tìm bài hát hoặc album"
            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-zinc-400"
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Tìm bài hát, nghệ sĩ hoặc album"
            type="text"
            value={searchValue}
          />
          {searchValue && (
            <Button
              aria-label="Xóa nội dung tìm kiếm"
              className="size-7 rounded-full text-zinc-400 hover:text-white"
              onClick={() => onSearchChange("")}
              size="icon"
              type="button"
              variant="ghost"
            >
              <X className="size-4" />
            </Button>
          )}
        </label>
      )}

      <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
        {isAdmin && (
          <Button
            asChild
            className="hidden rounded-full bg-white/[0.08] text-xs text-white hover:bg-white/[0.14] sm:inline-flex"
            variant="ghost"
          >
            <Link href="/admin">
              <LayoutDashboard className="size-4" />
              Quản trị
            </Link>
          </Button>
        )}
        <SignedOut>
          <SignInOAuthButtons />
        </SignedOut>
        <SignedIn>
          <UserButton />
        </SignedIn>
      </div>
    </header>
  );
};

export default Topbar;
