import { useEffect, useSyncExternalStore } from "react";
import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { configuration } from "../account/supabase";
import { fallback, fetchLibrary, parseLibrary, type Entry } from "./library";
const offline = [...fallback, ...parseLibrary(require("./starter.json"))];
let rows = offline;
const subscribe = new Set<() => void>();
function listen(fn: () => void) {
  subscribe.add(fn);
  return () => {
    subscribe.delete(fn);
  };
}
function publish(next: Entry[]) {
  rows = next;
  subscribe.forEach((fn) => fn());
}
export const useLibrary = () =>
  useSyncExternalStore(
    listen,
    () => rows,
    () => offline,
  );
export function useLibrarySync() {
  useEffect(() => {
    const cfg = configuration();
    if (!cfg) return;
    const key = "asta.library.v1." + cfg.url;
    let active = true,
      loading = false;
    const ctl = new AbortController();
    async function refresh() {
      if (!active || loading || !cfg) return;
      loading = true;
      const job = new AbortController();
      const cancel = () => job.abort();
      ctl.signal.addEventListener("abort", cancel);
      const timer = setTimeout(cancel, 12000);
      try {
        const data = await fetchLibrary(cfg.url, cfg.key, job.signal);
        if (active) {
          publish(data);
          await AsyncStorage.setItem(key, JSON.stringify(data));
        }
      } catch {
      } finally {
        clearTimeout(timer);
        ctl.signal.removeEventListener("abort", cancel);
        loading = false;
      }
    }
    void AsyncStorage.getItem(key)
      .then((s) => {
        if (active && s) publish(parseLibrary(JSON.parse(s)));
      })
      .catch(() => {})
      .finally(refresh);
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") void refresh();
    });
    const interval = setInterval(() => {
      if (AppState.currentState === "active") void refresh();
    }, 300000);
    return () => {
      active = false;
      clearInterval(interval);
      ctl.abort();
      sub.remove();
    };
  }, []);
  return useLibrary();
}
