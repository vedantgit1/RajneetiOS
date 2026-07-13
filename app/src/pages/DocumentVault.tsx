import { Archive } from "lucide-react";
import ComingSoon from "../components/ComingSoon";

export default function DocumentVault() {
  return (
    <ComingSoon
      icon={Archive}
      eyebrow="Document Vault"
      title="Every letter, GO, and file — in one place"
      description="Encrypted storage for correspondence, government orders, judgments, and scheme guidelines, indexed into the same knowledge graph the Oracle searches."
      phase="Planned — Phase 1"
    />
  );
}
