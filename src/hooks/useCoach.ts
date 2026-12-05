import { useCallback, useState } from "react";
import { useUI } from "../components/UIProvider";
import { MUSCLE_OPTIONS, PLAN_GOALS } from "../lib/constants";
import { getErrorMessage } from "../lib/errors";
import { useCoachChat } from "../services/coachService";
import { useGeneratePlan, useSavePlan } from "../services/workoutPlanService";
import type { ChatMessage } from "../types/ChatMessage";
import type {
  ActivePlan,
  GeneratedWorkoutPlan,
} from "../types/entities/WorkoutPlan";

export type CoachTab = "planner" | "saved" | "chat";

// Limits enforced by the API's chat endpoint.
const MAX_CHAT_TURNS = 10;
export const MAX_CHAT_TEXT = 2000;

const withProgress = (
  plan: GeneratedWorkoutPlan & { id?: string }
): ActivePlan => ({
  ...plan,
  exercises: plan.exercises.map((e) => ({
    ...e,
    doneSets: Array.from({ length: e.sets }, () => false),
  })),
});

/** Planner, saved-plan and chat state for the coach screen. */
export function useCoach() {
  const { showToast } = useUI();
  const generateMutation = useGeneratePlan();
  const saveMutation = useSavePlan();
  const chatMutation = useCoachChat();

  const [sub, setSub] = useState<CoachTab>("planner");
  const [goal, setGoal] = useState(PLAN_GOALS[1]);
  const [duration, setDuration] = useState(45);
  const [muscle, setMuscle] = useState(MUSCLE_OPTIONS[0].value);
  const [note, setNote] = useState("");
  const [plan, setPlan] = useState<ActivePlan | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const generate = useCallback(async () => {
    setPlan(null);
    try {
      const generated = await generateMutation.mutateAsync({
        goal,
        durationMinutes: duration,
        muscle,
        note: note.trim() || null,
      });
      setPlan(withProgress(generated));
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  }, [generateMutation, goal, duration, muscle, note, showToast]);

  const toggleSet = useCallback((exerciseIndex: number, setIndex: number) => {
    setPlan((current) =>
      current
        ? {
            ...current,
            exercises: current.exercises.map((e, i) =>
              i === exerciseIndex
                ? {
                    ...e,
                    doneSets: e.doneSets.map((done, j) => (j === setIndex ? !done : done)),
                  }
                : e
            ),
          }
        : current
    );
  }, []);

  const saveCurrent = useCallback(async () => {
    if (!plan) return;
    if (plan.id) {
      showToast("این برنامه قبلاً ذخیره شده است.", "info");
      return;
    }
    try {
      const { exercises, id: _id, ...rest } = plan;
      const saved = await saveMutation.mutateAsync({
        ...rest,
        exercises: exercises.map(({ doneSets: _done, ...exercise }) => exercise),
      });
      setPlan((current) => (current ? { ...current, id: saved.id } : current));
      showToast("برنامه ذخیره شد.", "success");
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  }, [plan, saveMutation, showToast]);

  /** Opens a saved plan in the planner. */
  const loadPlan = useCallback((saved: GeneratedWorkoutPlan & { id: string }) => {
    setPlan(withProgress(saved));
    setSub("planner");
  }, []);

  const sendChat = useCallback(
    async (text: string) => {
      const trimmed = text.trim().slice(0, MAX_CHAT_TEXT);
      if (!trimmed || chatMutation.isPending) return;

      const userMessage: ChatMessage = { role: "User", text: trimmed };
      setMessages((current) => [...current, userMessage]);

      const history = [...messages.filter((m) => !m.error), userMessage].slice(
        -MAX_CHAT_TURNS
      );
      try {
        const reply = await chatMutation.mutateAsync(history);
        setMessages((current) => [...current, { role: "Model", text: reply }]);
      } catch (error) {
        setMessages((current) => [
          ...current,
          { role: "Model", text: getErrorMessage(error), error: true },
        ]);
      }
    },
    [messages, chatMutation]
  );

  const resetChat = useCallback(() => setMessages([]), []);

  return {
    sub,
    setSub,
    goal,
    setGoal,
    duration,
    setDuration,
    muscle,
    setMuscle,
    note,
    setNote,
    plan,
    generating: generateMutation.isPending,
    generate,
    toggleSet,
    saveCurrent,
    loadPlan,
    messages,
    chatBusy: chatMutation.isPending,
    sendChat,
    resetChat,
  };
}

export type Coach = ReturnType<typeof useCoach>;
