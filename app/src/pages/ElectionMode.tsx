import { Vote } from "lucide-react";
import ComingSoon from "../components/ComingSoon";

export default function ElectionMode() {
  return (
    <ComingSoon
      icon={Vote}
      eyebrow="Election Mode"
      title="The war room, when it's time"
      description="Booth-level battle maps, volunteer deployment, turnout modeling, and compliance co-pilot — the same graph you've built for years, turned into a campaign operating system overnight."
      phase="Planned — Phase 4"
    />
  );
}
