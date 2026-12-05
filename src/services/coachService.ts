import { useMutation } from "@tanstack/react-query";
import type { ChatMessage } from "../types/ChatMessage";
import { api } from "./api";

/** The API keeps no chat state: the client sends the recent history, ending with the new user message. */
export const useCoachChat = () =>
  useMutation({
    mutationFn: async (history: ChatMessage[]) =>
      (
        await api.post<{ reply: string }>("/api/coach/chat", {
          history: history.map(({ role, text }) => ({ role, text })),
        })
      ).data.reply,
  });
