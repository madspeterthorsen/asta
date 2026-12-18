import { router, useLocalSearchParams } from "expo-router";
import { courses } from "../content";
import { useStore } from "../state/provider";
import { useRef, useState } from "react";
import { DesignCourse } from "../components/DesignCourse";
export default function Course() {
  const { id } = useLocalSearchParams<{
    id: string;
    design?: string;
  }>();
  const { state, save } = useStore();
  const saving = useRef(false);
  const [busy, setBusy] = useState(false);
  const c = courses.find((c) => c.id === id);
  return (
    <DesignCourse
      course={c}
      completed={state.progress.completed}
      busy={busy}
      onBack={() =>
        router.canGoBack() ? router.back() : router.replace("/(tabs)/journey")
      }
      onOpen={async () => {
        if (!c) {
          router.replace("/(tabs)/journey");
          return;
        }
        if (saving.current) return;
        saving.current = true;
        setBusy(true);
        try {
          if (
            await save((s) => ({
              ...s,
              progress: { ...s.progress, selectedCourse: c.id },
            }))
          )
            router.navigate("/(tabs)/journey");
        } finally {
          saving.current = false;
          setBusy(false);
        }
      }}
    />
  );
}
