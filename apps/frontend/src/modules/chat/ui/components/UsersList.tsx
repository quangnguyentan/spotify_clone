"use client";

import { useMemo, useState } from "react";
import { Search, UsersRound } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useChatStore } from "@/stores/useChatStore";

const UsersList = () => {
  const [query, setQuery] = useState("");
  const {
    users,
    selectedUser,
    isLoadingUsers,
    setSelectedUser,
    onlineUsers,
    error,
  } = useChatStore();

  const filteredUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    if (!normalizedQuery) {
      return users;
    }
    return users.filter((user) =>
      user.fullName.toLocaleLowerCase().includes(normalizedQuery),
    );
  }, [query, users]);

  return (
    <aside className="flex min-h-0 flex-col border-b border-white/[0.08] bg-[#101010] md:border-b-0 md:border-r">
      <div className="border-b border-white/[0.06] px-4 pb-4 pt-5 sm:px-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-white">
              Tin nhắn
            </h1>
            <p className="mt-1 text-xs text-zinc-500">Trò chuyện với bạn bè</p>
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs text-zinc-400">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            {onlineUsers.size} online
          </div>
        </div>

        <label className="mt-4 flex h-10 items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.035] px-3 text-zinc-500 transition-colors focus-within:border-emerald-400/40 focus-within:bg-white/[0.05]">
          <Search className="size-4 shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm bạn bè"
            aria-label="Tìm bạn bè"
            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-zinc-600"
          />
        </label>
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-1 p-2.5">
          {isLoadingUsers ? (
            <div className="space-y-2 p-2" aria-label="Đang tải bạn bè">
              {[0, 1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="flex animate-pulse items-center gap-3 rounded-xl p-3"
                >
                  <div className="size-11 rounded-full bg-white/[0.07]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-2/3 rounded bg-white/[0.07]" />
                    <div className="h-2.5 w-1/3 rounded bg-white/[0.05]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredUsers.length ? (
            filteredUsers.map((user) => {
              const isOnline = onlineUsers.has(user.clerkId);
              const isSelected = selectedUser?.clerkId === user.clerkId;
              return (
                <button
                  key={user._id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedUser(user)}
                  className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${
                    isSelected
                      ? "bg-emerald-400/[0.11] ring-1 ring-inset ring-emerald-400/20"
                      : "hover:bg-white/[0.045]"
                  }`}
                >
                  <div className="relative shrink-0">
                    <Avatar className="size-11 border border-white/10">
                      <AvatarImage src={user.imageUrl} />
                      <AvatarFallback>
                        {user.fullName?.trim().charAt(0).toUpperCase() ?? "?"}
                      </AvatarFallback>
                    </Avatar>
                    <span
                      className={`absolute bottom-0 right-0 size-3 rounded-full border-2 border-[#101010] ${
                        isOnline ? "bg-emerald-400" : "bg-zinc-600"
                      }`}
                    />
                  </div>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-zinc-100">
                      {user.fullName}
                    </span>
                    <span
                      className={`mt-1 block text-xs ${
                        isOnline ? "text-emerald-300" : "text-zinc-500"
                      }`}
                    >
                      {isOnline ? "Đang hoạt động" : "Ngoại tuyến"}
                    </span>
                  </span>
                </button>
              );
            })
          ) : error ? (
            <p
              role="alert"
              className="rounded-xl border border-red-400/20 bg-red-400/[0.07] p-4 text-center text-xs leading-5 text-red-200"
            >
              {error}
            </p>
          ) : (
            <div className="flex flex-col items-center px-4 py-12 text-center">
              <UsersRound className="size-6 text-zinc-600" />
              <p className="mt-3 text-sm text-zinc-400">
                {query ? "Không tìm thấy người dùng" : "Chưa có bạn bè"}
              </p>
              {!query && (
                <p className="mt-1 text-xs text-zinc-600">
                  Người dùng khác sẽ xuất hiện ở đây.
                </p>
              )}
            </div>
          )}
        </div>
      </ScrollArea>
    </aside>
  );
};

export default UsersList;
