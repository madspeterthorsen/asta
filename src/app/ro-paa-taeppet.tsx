import { useAppForeground } from "../components/motion";
import MatScreen from "../features/astal/MatScreen";

// Standalone preview without recording a training session.
export default function MatPreview() {
  const active = useAppForeground();
  return <MatScreen active={active} />;
}
