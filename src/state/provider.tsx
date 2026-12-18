import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState as NativeAppState } from "react-native";
import { localDate } from "../domain/rules";
import type { AppState } from "../domain/models";
import { decodeState, initialState, STORAGE_KEY } from "./storage";
type Store = {
  today: string;
  state: AppState;
  ready: boolean;
  error: string;
  save: (fn: (s: AppState) => AppState, failureMessage?: string) => Promise<boolean>;
  reload: () => void;
  reset: () => Promise<boolean>;
};
const Context = createContext<Store>(null!);
export function StateProvider({ children }: { children: React.ReactNode }) {
  const [today, setToday] = useState(() => localDate(new Date()));
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refreshDay = () => {
      clearTimeout(timer);
      const now = new Date();
      setToday(localDate(now));
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      timer = setTimeout(refreshDay, midnight.getTime() - now.getTime());
    };
    refreshDay();
    const subscription = NativeAppState.addEventListener("change", status => {
      if (status === "active") refreshDay();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []);
  const [state, setState] = useState(initialState),
    [ready, setReady] = useState(false),
    [error, setError] = useState("");
  const ref = useRef(state);
  const queue = useRef(Promise.resolve(true));
  const reload = () => {
    setError("");
    setReady(false);
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        const next = decodeState(raw);
        ref.current = next;
        setState(next);
        setReady(true);
        setError("");
      })
      .catch(() =>
        setError(
          "Dine gemte data kunne ikke åbnes. Din profil og fremgang bliver ikke nulstillet.",
        ),
      );
  };
  useEffect(() => {
    reload();
  }, []);
  const save = (fn: (s: AppState) => AppState, failureMessage?: string) => {
    const task = queue.current.then(async () => {
      const next = fn(ref.current);
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        ref.current = next;
        setState(next);
        setError("");
        return true;
      } catch {
        setError(
          failureMessage || "Ændringen blev ikke gemt. Kontrollér pladsen på enheden, og prøv igen.",
        );
        return false;
      }
    });
    queue.current = task;
    return task;
  };
  return (
    <Context.Provider
      value={{
        today,
        state,
        ready,
        error,
        save,
        reload,
        reset: () => save(() => initialState()),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useStore = () => useContext(Context);
