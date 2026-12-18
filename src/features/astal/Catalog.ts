import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { configuration } from "../account/supabase";
import { catalog, type Edition } from "./coaching";
export function useCatalog() {
  const [rows, set] = useState<Edition[]>([]);
  useEffect(() => {
    const cfg = configuration();
    if (!cfg || process.env.EXPO_PUBLIC_ASTA_LEGACY_CATALOG !== "1") return;
    const key = "asta.catalog.1." + cfg.url;
    let alive = true,
      loading = false;
    const refresh = async () => {
      if (loading) return;
      loading = true;
      const c = new AbortController(),
        timer = setTimeout(() => c.abort(), 9000);
      try {
        const r = await fetch(
          cfg.url +
            "/rest/v1/asta_content?select=slug,version,lesson,title,body&published=eq.true&order=slug",
          { headers: { apikey: cfg.key }, signal: c.signal },
        );
        if (!r.ok) return;
        const next = catalog(await r.json());
        if (alive) {
          set(next);
          await AsyncStorage.setItem(key, JSON.stringify(next));
        }
      } catch {
      } finally {
        loading = false;
        clearTimeout(timer);
      }
    };
    void AsyncStorage.getItem(key)
      .then((s) => {
        if (alive && s) set(catalog(JSON.parse(s)));
      })
      .catch(() => {})
      .finally(() => {
        if (alive) void refresh();
      });
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });
    return () => {
      alive = false;
      listener.remove();
    };
  }, []);
  return rows;
}
