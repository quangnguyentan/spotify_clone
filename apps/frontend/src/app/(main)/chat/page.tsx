"use client";

import { useEffect, useRef } from "react";
import { useUser } from "@clerk/clerk-react";
import { MessagesSquare } from "lucide-react";
import Topbar from "@/components/Topbar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useChatStore } from "@/stores/useChatStore";
import UsersList from "@/modules/chat/ui/components/UsersList";
import ChatHeader from "@/modules/chat/ui/components/ChatHeader";
import MessageInput from "@/modules/chat/ui/components/MessageInput";

const formatTime = (date: string) =>
  new Date(date).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });

const ChatPage = () => {
  const { user } = useUser();
  const bottomRef = useRef<HTMLDivElement>(null);
  const {
    messages,
    selectedUser,
    fetchUsers,
    fetchMessages,
    isLoadingMessages,
    error,
  } = useChatStore();

  useEffect(() => {
    if (user) {
      void fetchUsers();
    }
  }, [fetchUsers, user]);

  useEffect(() => {
    if (selectedUser) {
      void fetchMessages(selectedUser.clerkId);
    }
  }, [selectedUser, fetchMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, selectedUser?.clerkId]);

  return (
    <main className="flex h-full flex-col overflow-hidden bg-[radial-gradient(ellipse_at_top_left,_rgba(29,185,84,0.08),_transparent_34%)]">
      <Topbar />

      <div className="min-h-0 flex-1 p-3 sm:p-5">
        <section className="grid h-full min-h-0 grid-rows-[minmax(0,0.42fr)_minmax(0,0.58fr)] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111] shadow-2xl shadow-black/30 md:grid-cols-[300px_minmax(0,1fr)] md:grid-rows-1 xl:grid-cols-[340px_minmax(0,1fr)]">
          <UsersList />

          <section
            aria-label="Cuộc trò chuyện"
            className="flex min-h-0 min-w-0 flex-col bg-[#141414]/90"
          >
            {selectedUser ? (
              <>
                <ChatHeader />

                <ScrollArea className="min-h-0 flex-1">
                  <div className="flex min-h-full flex-col justify-end gap-5 p-4 sm:p-6">
                    {error && (
                      <p
                        role="alert"
                        className="mx-auto max-w-lg rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-2 text-center text-sm text-red-200"
                      >
                        {error}
                      </p>
                    )}

                    {isLoadingMessages && messages.length === 0 && (
                      <p className="py-8 text-center text-sm text-zinc-500">
                        Đang tải tin nhắn...
                      </p>
                    )}

                    {!isLoadingMessages && messages.length === 0 && (
                      <div className="mx-auto flex max-w-sm flex-col items-center gap-3 py-12 text-center">
                        <div className="grid size-14 place-items-center rounded-2xl bg-emerald-400/10 text-emerald-300">
                          <MessagesSquare className="size-6" />
                        </div>
                        <p className="font-medium text-zinc-200">
                          Bắt đầu cuộc trò chuyện
                        </p>
                        <p className="text-sm text-zinc-500">
                          Gửi lời chào đầu tiên tới {selectedUser.fullName}.
                        </p>
                      </div>
                    )}

                    {messages.map((message) => {
                      const isOwnMessage = message.senderId === user?.id;
                      return (
                        <div
                          key={message._id}
                          className={`flex items-end gap-2.5 ${
                            isOwnMessage ? "flex-row-reverse" : ""
                          }`}
                        >
                          <Avatar className="size-8 shrink-0 border border-white/10">
                            <AvatarImage
                              src={
                                isOwnMessage
                                  ? user?.imageUrl
                                  : selectedUser.imageUrl
                              }
                            />
                            <AvatarFallback>
                              {(isOwnMessage
                                ? user?.fullName
                                : selectedUser.fullName
                              )
                                ?.trim()
                                .charAt(0)
                                .toUpperCase() ?? "?"}
                            </AvatarFallback>
                          </Avatar>

                          <div
                            className={`flex max-w-[82%] flex-col ${
                              isOwnMessage ? "items-end" : "items-start"
                            }`}
                          >
                            <div
                              className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                                isOwnMessage
                                  ? "rounded-br-md bg-emerald-500 text-black"
                                  : "rounded-bl-md border border-white/[0.07] bg-[#242424] text-zinc-100"
                              }`}
                            >
                              <p className="whitespace-pre-wrap break-words">
                                {message.content}
                              </p>
                            </div>
                            <time
                              dateTime={message.createdAt}
                              className="mt-1 px-1 text-[11px] text-zinc-500"
                            >
                              {formatTime(message.createdAt)}
                            </time>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={bottomRef} />
                  </div>
                </ScrollArea>

                <MessageInput />
              </>
            ) : (
              <NoConversationPlaceholder />
            )}
          </section>
        </section>
      </div>
    </main>
  );
};

export default ChatPage;

const NoConversationPlaceholder = () => (
  <div className="flex h-full flex-col items-center justify-center px-6 text-center">
    <div className="mb-5 grid size-16 place-items-center rounded-3xl bg-emerald-400/10 text-emerald-300">
      <MessagesSquare className="size-7" />
    </div>
    <h2 className="text-lg font-semibold text-white">Tin nhắn của bạn</h2>
    <p className="mt-2 max-w-xs text-sm leading-6 text-zinc-500">
      Chọn một người bạn ở danh sách bên trái để bắt đầu trò chuyện.
    </p>
  </div>
);
