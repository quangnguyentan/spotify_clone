import axios from "axios";
import { axiosInstance } from "@/lib/axios";
import { Message } from "@/types/message.type";
import { User } from "@/types/user.type";
import { create } from "zustand";
import { io, type Socket } from "socket.io-client";

interface ActivityUpdate {
  userId: string;
  activity: string;
}

interface ChatStore {
  users: User[];
  isLoadingUsers: boolean;
  isLoadingMessages: boolean;
  error: string | null;
  socket: Socket;
  isConnected: boolean;
  onlineUsers: Set<string>;
  userActivities: Map<string, string>;
  messages: Message[];
  selectedUser: User | null;

  fetchUsers: () => Promise<void>;
  initSocket: (userId: string) => void;
  disconnectSocket: () => void;
  sendMessage: (receiverId: string, content: string) => boolean;
  fetchMessages: (userId: string) => Promise<void>;
  setSelectedUser: (user: User | null) => void;
}

const baseURL =
  process.env.NODE_ENV === "development" ? "http://localhost:8080" : "/";

const socket = io(baseURL, {
  autoConnect: false,
  withCredentials: true,
});
let activeUserId: string | null = null;

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) {
      return "Phiên đăng nhập Clerk không hợp lệ. Hãy đăng nhập lại và kiểm tra cấu hình khóa Clerk.";
    }
    const responseMessage = error.response?.data?.message;
    return typeof responseMessage === "string" ? responseMessage : fallback;
  }
  return error instanceof Error ? error.message : fallback;
};

const appendConversationMessage = (message: Message) => {
  const { selectedUser } = useChatStore.getState();
  if (
    !selectedUser ||
    (message.senderId !== selectedUser.clerkId &&
      message.receiverId !== selectedUser.clerkId)
  ) {
    return;
  }

  useChatStore.setState((state) => {
    if (state.messages.some((item) => item._id === message._id)) {
      return state;
    }
    return { messages: [...state.messages, message] };
  });
};

export const useChatStore = create<ChatStore>((set, get) => ({
  users: [],
  isLoadingUsers: false,
  isLoadingMessages: false,
  error: null,
  socket,
  isConnected: false,
  onlineUsers: new Set(),
  userActivities: new Map(),
  messages: [],
  selectedUser: null,

  setSelectedUser: (user) =>
    set({ selectedUser: user, messages: [], error: null }),

  fetchUsers: async () => {
    set({ isLoadingUsers: true, error: null });
    try {
      const response = await axiosInstance.get<User[]>("/users");
      set({ users: response.data });
    } catch (error) {
      set({
        error: getErrorMessage(error, "Không thể tải danh sách người dùng."),
      });
    } finally {
      set({ isLoadingUsers: false });
    }
  },

  initSocket: (userId) => {
    if (activeUserId && activeUserId !== userId && socket.active) {
      socket.disconnect();
    }

    activeUserId = userId;
    socket.auth = { userId };
    if (!socket.active) {
      socket.connect();
    }
  },

  disconnectSocket: () => {
    if (socket.active) {
      socket.disconnect();
    }
    activeUserId = null;
    socket.auth = {};
    set({
      isConnected: false,
      onlineUsers: new Set(),
      userActivities: new Map(),
    });
  },

  sendMessage: (receiverId, content) => {
    const normalizedContent = content.trim();
    if (!normalizedContent) {
      return false;
    }
    if (!socket.connected) {
      set({ error: "Mất kết nối máy chủ chat. Vui lòng thử lại." });
      return false;
    }

    set({ error: null });
    socket.emit("send_message", {
      receiverId,
      content: normalizedContent,
    });
    return true;
  },

  fetchMessages: async (userId) => {
    set({ isLoadingMessages: true, error: null });
    try {
      const response = await axiosInstance.get<Message[]>(
        `/users/messages/${encodeURIComponent(userId)}`,
      );
      if (get().selectedUser?.clerkId === userId) {
        set({ messages: response.data });
      }
    } catch (error) {
      if (get().selectedUser?.clerkId === userId) {
        set({
          error: getErrorMessage(error, "Không thể tải tin nhắn."),
        });
      }
    } finally {
      if (get().selectedUser?.clerkId === userId) {
        set({ isLoadingMessages: false });
      }
    }
  },
}));

socket.on("connect", () => {
  useChatStore.setState({ isConnected: true, error: null });
  if (activeUserId) {
    socket.emit("user_connected", activeUserId);
  }
});

socket.on("disconnect", () => {
  useChatStore.setState({
    isConnected: false,
    onlineUsers: new Set(),
    userActivities: new Map(),
  });
});

socket.on("connect_error", () => {
  useChatStore.setState({
    isConnected: false,
    error: "Không thể kết nối máy chủ chat.",
  });
});

socket.on("users_online", (users: string[]) => {
  useChatStore.setState({ onlineUsers: new Set(users) });
});

socket.on("activities", (activities: [string, string][]) => {
  useChatStore.setState({ userActivities: new Map(activities) });
});

socket.on("user_connected", (userId: string) => {
  useChatStore.setState((state) => ({
    onlineUsers: new Set([...state.onlineUsers, userId]),
  }));
});

socket.on("user_disconnected", (userId: string) => {
  useChatStore.setState((state) => {
    const onlineUsers = new Set(state.onlineUsers);
    onlineUsers.delete(userId);
    return { onlineUsers };
  });
});

socket.on("receive_message", appendConversationMessage);
socket.on("message_sent", appendConversationMessage);

socket.on("message_error", (message: string) => {
  useChatStore.setState({ error: message });
});

socket.on("activity_updated", ({ userId, activity }: ActivityUpdate) => {
  useChatStore.setState((state) => {
    const userActivities = new Map(state.userActivities);
    userActivities.set(userId, activity);
    return { userActivities };
  });
});
