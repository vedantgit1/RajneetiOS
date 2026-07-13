import { Radio } from "lucide-react";
import ComingSoon from "../components/ComingSoon";

export default function MediaMonitor() {
  return (
    <ComingSoon
      icon={Radio}
      eyebrow="Media Monitor"
      title="Full-spectrum media monitoring"
      description="Vernacular press OCR, TV debate transcription, and cross-platform mention tracking — the deep monitoring layer behind the War Desk's narrative alerts, browsable on its own."
      phase="Planned — Phase 2"
    />
  );
}
