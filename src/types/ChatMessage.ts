import type { ChatRole } from "./enums";

export interface ChatMessage {
  role: ChatRole;
  text: string;
  /** Client-only: marks a failed coach reply. Never sent to the API. */
  error?: boolean;
}
