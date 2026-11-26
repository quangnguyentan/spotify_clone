"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useChatStore } from "@/stores/useChatStore";

const ChatHeader = () => {
  const { selectedUser, onlineUsers } = useChatStore();

  if (!selectedUser) {
    return null;
  }

  const isOnline = onlineUsers.has(selectedUser.clerkId);

  return (
    <header className="flex items-center justify-between border-b border-white/[0.07] bg-white/[0.015] px-4 py-3.5 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative shrink-0">
          <Avatar className="size-11 border border-white/10">
            <AvatarImage src={selectedUser.imageUrl} />
            <AvatarFallback>
              {selectedUser.fullName?.trim().charAt(0).toUpperCase() ?? "?"}
            </AvatarFallback>
          </Avatar>
          <span
            className={`absolute bottom-0 right-0 size-3 rounded-full border-2 border-[#141414] ${
              isOnline ? "bg-emerald-400" : "bg-zinc-600"
            }`}
          />
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-white">
            {selectedUser.fullName}
          </h2>
          <p
            className={`mt-0.5 text-xs ${
              isOnline ? "text-emerald-300" : "text-zinc-500"
            }`}
          >
            {isOnline ? "Đang hoạt động" : "Ngoại tuyến"}
          </p>
        </div>
      </div>
      <span className="hidden rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1 text-[11px] text-zinc-500 sm:inline-flex">
        Tin nhắn riêng tư
      </span>
    </header>
  );
};

export default ChatHeader;
