"use client";

import { FormEvent, useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useChatStore } from "@/stores/useChatStore";

const MessageInput = () => {
  const [newMessage, setNewMessage] = useState("");
  const { selectedUser, sendMessage, isConnected } = useChatStore();

  const handleSend = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedUser || !newMessage.trim()) {
      return;
    }

    if (sendMessage(selectedUser.clerkId, newMessage)) {
      setNewMessage("");
    }
  };

  return (
    <div className="border-t border-white/[0.07] bg-[#121212] px-4 py-4 sm:px-6">
      <form onSubmit={handleSend} className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 items-center rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 transition-colors focus-within:border-emerald-400/40 focus-within:bg-white/[0.05]">
          <Input
            placeholder="Nhập tin nhắn..."
            aria-label="Nhập tin nhắn"
            value={newMessage}
            onChange={(event) => setNewMessage(event.target.value)}
            maxLength={2000}
            className="h-12 border-0 bg-transparent px-0 text-sm text-white shadow-none placeholder:text-zinc-600 focus-visible:ring-0"
          />
        </div>
        <Button
          type="submit"
          aria-label="Gửi tin nhắn"
          disabled={!newMessage.trim() || !isConnected}
          className="size-12 shrink-0 rounded-2xl bg-emerald-400 text-black shadow-lg shadow-emerald-950/20 transition hover:bg-emerald-300 disabled:bg-zinc-800 disabled:text-zinc-500"
        >
          <Send className="size-4" />
        </Button>
      </form>
      <p className="mt-2 px-1 text-[11px] text-zinc-600">
        {isConnected
          ? "Nhấn Enter để gửi tin nhắn"
          : "Đang kết nối máy chủ chat..."}
      </p>
    </div>
  );
};

export default MessageInput;
