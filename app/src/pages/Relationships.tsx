import { useState } from "react";
import { type Contact } from "../data/mockData";
import { useProfile } from "../context/ProfileContext";
import { useLocalCollection } from "../hooks/useLocalCollection";
import { Users, Phone, Calendar, Flame, Plus, X, UserRound } from "lucide-react";

const tempMeta: Record<Contact["temperature"], { label: string; color: string; dot: string }> = {
  warm: { label: "Warm", color: "text-teal-400", dot: "bg-teal-500" },
  cooling: { label: "Cooling", color: "text-gold-400", dot: "bg-gold-500" },
  cold: { label: "Cold", color: "text-azure-400", dot: "bg-azure-500" },
  estranged: { label: "Estranged", color: "text-rose-400", dot: "bg-rose-500" },
};

function newId() {
  return `R-${Date.now().toString(36).toUpperCase()}`;
}

export default function Relationships() {
  const { profile } = useProfile();
  const { items: contacts, setItems: setContacts } = useLocalCollection<Contact>(
    "rajniti_contacts_v2",
    []
  );
  const [showForm, setShowForm] = useState(false);
  const needsAttention = contacts.filter(
    (c) => c.temperature === "cooling" || c.temperature === "cold" || c.temperature === "estranged"
  );

  const addContact = (draft: {
    name: string;
    role: string;
    category: Contact["category"];
    temperature: Contact["temperature"];
    note: string;
  }) => {
    const contact: Contact = {
      id: newId(),
      name: draft.name,
      role: draft.role,
      category: draft.category,
      temperature: draft.temperature,
      lastContact: "Just added",
      daysSinceContact: 0,
      note: draft.note,
    };
    setContacts((items) => [contact, ...items]);
    setShowForm(false);
  };

  return (
    <div className="mx-auto max-w-4xl px-10 py-10">
      <div className="mb-1 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[12.5px] font-medium text-azure-400">
          <Users size={13} />
          RELATIONSHIP INTELLIGENCE · THE DURBAR GRAPH
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 rounded-lg bg-gold-500 px-3.5 py-1.5 text-[12px] font-medium text-base-950 hover:bg-gold-400"
        >
          <Plus size={13} /> Add contact
        </button>
      </div>
      <h1 className="mb-2 text-[22px] font-semibold tracking-tight text-base-50">
        Journalists, officers, leaders — organized in one place.
      </h1>
      <p className="mb-8 text-[13.5px] text-base-400">
        Add the people who matter to your office{profile?.constituency ? ` in ${profile.constituency}` : ""}.
      </p>

      {contacts.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-base-700/60 bg-base-900/30 px-6 py-16 text-center">
          <UserRound size={26} className="mb-3 text-base-600" />
          <div className="text-[13px] font-medium text-base-300">No contacts added yet</div>
          <p className="mt-1 text-[12px] text-base-500">
            Add the journalists, officers, and community leaders you actually work with.
          </p>
        </div>
      ) : (
        <>
          {needsAttention.length > 0 && (
            <div className="mb-6 rounded-xl border border-gold-500/25 bg-gold-500/5 p-4">
              <div className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-gold-400">
                <Flame size={13} /> {needsAttention.length} relationship{needsAttention.length === 1 ? "" : "s"} need attention
              </div>
              <p className="text-[12.5px] text-base-300">
                Marked cooling, cold, or estranged based on how you set them when adding or updating a contact.
              </p>
            </div>
          )}

          <div className="space-y-3">
            {contacts.map((c) => {
              const tone = tempMeta[c.temperature];
              return (
                <div key={c.id} className="rounded-xl border border-base-700/60 bg-base-900/50 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${tone.dot}`} />
                        <h3 className="text-[14px] font-medium text-base-50">{c.name}</h3>
                        <span className="rounded-full bg-base-800 px-2 py-0.5 text-[10px] text-base-400">{c.category}</span>
                      </div>
                      <div className="mt-0.5 text-[12px] text-base-400">{c.role}</div>
                      {c.note && <p className="mt-2 text-[12.5px] leading-relaxed text-base-300">{c.note}</p>}
                      {c.upcoming && (
                        <div className="mt-2 flex items-center gap-1.5 text-[11.5px] text-gold-400">
                          <Calendar size={12} /> {c.upcoming}
                        </div>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <span className={`text-[11px] font-medium ${tone.color}`}>{tone.label}</span>
                      <span className="text-[10.5px] text-base-500">{c.lastContact}</span>
                      <button className="flex items-center gap-1.5 rounded-lg bg-base-850 px-3 py-1.5 text-[11.5px] text-base-200 transition hover:bg-base-800">
                        <Phone size={11} /> Call now
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {showForm && <ContactForm onCancel={() => setShowForm(false)} onSubmit={addContact} />}
    </div>
  );
}

function ContactForm({
  onCancel,
  onSubmit,
}: {
  onCancel: () => void;
  onSubmit: (draft: {
    name: string;
    role: string;
    category: Contact["category"];
    temperature: Contact["temperature"];
    note: string;
  }) => void;
}) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [category, setCategory] = useState<Contact["category"]>("Community Leader");
  const [temperature, setTemperature] = useState<Contact["temperature"]>("warm");
  const [note, setNote] = useState("");

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 px-6">
      <div className="w-full max-w-md rounded-2xl border border-base-700 bg-base-900 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-[15px] font-semibold text-base-50">Add a contact</h3>
          <button onClick={onCancel} className="text-base-500 hover:text-base-300">
            <X size={16} />
          </button>
        </div>
        <div className="space-y-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            className="w-full rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none focus:border-gold-500"
          />
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role / title"
            className="w-full rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none focus:border-gold-500"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Contact["category"])}
              className="rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none"
            >
              {(["Journalist", "Officer", "Community Leader", "Party", "Donor", "Volunteer"] as const).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={temperature}
              onChange={(e) => setTemperature(e.target.value as Contact["temperature"])}
              className="rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none"
            >
              {(["warm", "cooling", "cold", "estranged"] as const).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Notes (optional)"
            rows={3}
            className="w-full resize-none rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none focus:border-gold-500"
          />
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onCancel} className="rounded-lg px-3.5 py-2 text-[12.5px] text-base-400 hover:text-base-200">
            Cancel
          </button>
          <button
            onClick={() => name.trim() && onSubmit({ name, role, category, temperature, note })}
            className="rounded-lg bg-gold-500 px-4 py-2 text-[12.5px] font-medium text-base-950 hover:bg-gold-400"
          >
            Add contact
          </button>
        </div>
      </div>
    </div>
  );
}
