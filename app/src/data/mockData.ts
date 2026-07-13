// Data model definitions for the app's local knowledge graph.
// All records are created by the user through the UI (Citizen Desk, Promise
// Ledger, Relationships) and persisted to the browser via useLocalCollection —
// nothing here ships pre-seeded with sample content.

export type Urgency = "critical" | "high" | "medium" | "low";

export interface Complaint {
  id: string;
  citizen: string;
  phone: string;
  village: string;
  ward: string;
  category: string;
  channel: "WhatsApp" | "Call" | "Meeting" | "Letter";
  text: string;
  language: string;
  urgency: Urgency;
  status: "new" | "routed" | "escalated" | "resolved";
  daysOpen: number;
  department: string;
  aiAction: string;
  receivedAt: string;
  duplicateCount?: number;
}

export interface Promise {
  id: string;
  title: string;
  madeTo: string;
  madeAt: string;
  source: "Speech" | "Meeting" | "WhatsApp" | "Letter";
  department: string;
  owner: string;
  deadline: string;
  status: "pending" | "in_progress" | "stuck" | "done";
  daysOverdue?: number;
}

export interface NarrativeItem {
  id: string;
  headline: string;
  stage: "spark" | "smolder" | "fire";
  source: string;
  reach: string;
  sentiment: "negative" | "neutral" | "positive";
  summary: string;
  suggestedResponse: string;
  detectedAt: string;
  link?: string;
}

export interface Contact {
  id: string;
  name: string;
  role: string;
  category: "Journalist" | "Officer" | "Community Leader" | "Party" | "Donor" | "Volunteer";
  temperature: "warm" | "cooling" | "cold" | "estranged";
  lastContact: string;
  daysSinceContact: number;
  note: string;
  upcoming?: string;
}

export const todaysThought =
  "Public office is a trust — every file on this desk is a promise made to someone waiting.";
