import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useProfile } from "../context/ProfileContext";
import { useAuth } from "../context/AuthContext";
import { GoogleLoginButton } from "../components/GoogleLoginButton";
import {
  emptyProfile,
  LANGUAGE_OPTIONS,
  POSITIONS,
  PRIORITY_ISSUE_OPTIONS,
  type OfficeProfile,
} from "../types/profile";
import { Check, ChevronLeft, ChevronRight, Sparkles, User, Building2, ListChecks } from "lucide-react";

const STEPS = [
  { key: "identity", label: "Identity", icon: User },
  { key: "office", label: "Office", icon: Building2 },
  { key: "priorities", label: "Priorities", icon: ListChecks },
] as const;

export default function ProfileCreation({ mode = "create" }: { mode?: "create" | "edit" }) {
  const { profile, saveProfile } = useProfile();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<OfficeProfile>(profile ?? emptyProfile);

  // Auto-fill from Google Profile when user logs in via Google
  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f,
        fullName: f.fullName || user.displayName || "",
        officeEmail: f.officeEmail || user.email || "",
      }));
    }
  }, [user]);

  const update = <K extends keyof OfficeProfile>(key: K, value: OfficeProfile[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const toggleInArray = (key: "languages" | "priorityIssues", value: string) => {
    setForm((f) => {
      const arr = f[key];
      const next = arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
      return { ...f, [key]: next };
    });
  };

  const canProceedStep0 = form.fullName.trim() && form.position && form.constituency.trim() && form.state.trim();
  const canProceedStep1 = form.officePhone.trim() || form.officeEmail.trim();

  const handleSave = () => {
    saveProfile(form);
    navigate("/app");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-base-950 px-6 py-12">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <div className="mb-3 flex items-center justify-center gap-2 text-[12.5px] font-medium text-gold-400">
            <Sparkles size={13} />
            {mode === "edit" ? "EDIT OFFICE PROFILE" : "SET UP YOUR OFFICE"}
          </div>
          <h1 className="text-[26px] font-semibold tracking-tight text-base-50">
            {mode === "edit" ? "Update your office profile" : "Tell us about your office"}
          </h1>
          <p className="mt-2 text-[13.5px] text-base-400">
            This becomes the brain the rest of Rajniti OS is built around — nothing is shared, it's
            stored only in this browser for now.
          </p>
        </div>

        <div className="mb-8 flex items-center justify-center gap-2">
          {STEPS.map((s, i) => (
            <div key={s.key} className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full border text-[12px] font-medium transition ${
                  i < step
                    ? "border-teal-500 bg-teal-500/15 text-teal-400"
                    : i === step
                    ? "border-gold-500 bg-gold-500/15 text-gold-400"
                    : "border-base-700 text-base-500"
                }`}
              >
                {i < step ? <Check size={14} /> : <s.icon size={14} />}
              </div>
              {i < STEPS.length - 1 && (
                <div className={`h-px w-10 ${i < step ? "bg-teal-500/50" : "bg-base-700"}`} />
              )}
            </div>
          ))}
        </div>

        <div className="glass rounded-2xl p-7">
          {step === 0 && (
            <div className="space-y-4 fade-up">
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3.5 text-center">
                <div className="mb-2 text-[12px] font-medium text-amber-300">
                  Fast track setup with your Google Account:
                </div>
                <div className="flex justify-center">
                  <GoogleLoginButton label="Auto-fill identity with Google" />
                </div>
              </div>

              <Field label="Full name">
                <input
                  value={form.fullName}
                  onChange={(e) => update("fullName", e.target.value)}
                  placeholder="K. Srinivas Rao"
                  className="input"
                />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Honorific">
                  <select
                    value={form.honorific}
                    onChange={(e) => update("honorific", e.target.value)}
                    className="input"
                  >
                    {["Hon.", "Shri", "Smt.", "Dr.", "None"].map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Position">
                  <select
                    value={form.position}
                    onChange={(e) => update("position", e.target.value)}
                    className="input"
                  >
                    {POSITIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Constituency / Ward">
                  <input
                    value={form.constituency}
                    onChange={(e) => update("constituency", e.target.value)}
                    placeholder="e.g. Kondapur constituency"
                    className="input"
                  />
                </Field>
                <Field label="State / UT">
                  <input
                    value={form.state}
                    onChange={(e) => update("state", e.target.value)}
                    placeholder="e.g. Telangana"
                    className="input"
                  />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Party">
                  <input
                    value={form.party}
                    onChange={(e) => update("party", e.target.value)}
                    placeholder="Party name"
                    className="input"
                  />
                </Field>
                <Field label="Term start year">
                  <input
                    value={form.termStartYear}
                    onChange={(e) => update("termStartYear", e.target.value)}
                    placeholder="2024"
                    className="input"
                  />
                </Field>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4 fade-up">
              <Field label="Office address">
                <textarea
                  value={form.officeAddress}
                  onChange={(e) => update("officeAddress", e.target.value)}
                  placeholder="Constituency office address"
                  rows={2}
                  className="input resize-none"
                />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Official phone">
                  <input
                    value={form.officePhone}
                    onChange={(e) => update("officePhone", e.target.value)}
                    placeholder="+91…"
                    className="input"
                  />
                </Field>
                <Field label="Official email">
                  <input
                    value={form.officeEmail}
                    onChange={(e) => update("officeEmail", e.target.value)}
                    placeholder="office@…"
                    className="input"
                  />
                </Field>
              </div>
              <Field label="Staff size">
                <select
                  value={form.staffSize}
                  onChange={(e) => update("staffSize", e.target.value)}
                  className="input"
                >
                  <option value="">Select…</option>
                  {["1-5", "6-15", "16-30", "31-60", "60+"].map((s) => (
                    <option key={s} value={s}>
                      {s} people
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Languages your office works in">
                <ChipGroup
                  options={LANGUAGE_OPTIONS}
                  selected={form.languages}
                  onToggle={(v) => toggleInArray("languages", v)}
                />
              </Field>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5 fade-up">
              <Field label="Top priority issues in your constituency">
                <ChipGroup
                  options={PRIORITY_ISSUE_OPTIONS}
                  selected={form.priorityIssues}
                  onToggle={(v) => toggleInArray("priorityIssues", v)}
                />
              </Field>

              <div className="rounded-xl border border-base-700/60 bg-base-900/50 p-4">
                <div className="mb-2 text-[11px] uppercase tracking-wide text-base-500">Review</div>
                <div className="space-y-1 text-[13px] text-base-200">
                  <div>
                    <b>{form.honorific} {form.fullName || "—"}</b> · {form.position}
                  </div>
                  <div className="text-base-400">
                    {form.constituency || "—"}, {form.state || "—"} {form.party && `· ${form.party}`}
                  </div>
                  <div className="text-base-400">
                    {form.languages.length > 0 ? form.languages.join(", ") : "No languages selected"}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-7 flex items-center justify-between">
            <button
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="flex items-center gap-1 rounded-lg px-3 py-2 text-[13px] text-base-400 transition hover:text-base-200 disabled:opacity-0"
            >
              <ChevronLeft size={14} /> Back
            </button>

            {step < STEPS.length - 1 ? (
              <button
                onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                disabled={step === 0 ? !canProceedStep0 : !canProceedStep1}
                className="flex items-center gap-1.5 rounded-lg bg-gold-500 px-4 py-2 text-[13px] font-medium text-base-950 transition hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Continue <ChevronRight size={14} />
              </button>
            ) : (
              <button
                onClick={handleSave}
                className="flex items-center gap-1.5 rounded-lg bg-gold-500 px-4 py-2 text-[13px] font-medium text-base-950 transition hover:bg-gold-400"
              >
                <Check size={14} /> {mode === "edit" ? "Save changes" : "Save & enter your office"}
              </button>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .input {
          width: 100%;
          background: var(--color-base-850);
          border: 1px solid var(--color-base-700);
          border-radius: 0.6rem;
          padding: 0.55rem 0.75rem;
          font-size: 13px;
          color: var(--color-base-100);
          outline: none;
        }
        .input:focus {
          border-color: var(--color-gold-500);
        }
        .input::placeholder {
          color: var(--color-base-500);
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1.5 text-[12px] font-medium text-base-300">{label}</div>
      {children}
    </label>
  );
}

function ChipGroup({
  options,
  selected,
  onToggle,
}: {
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((opt) => {
        const active = selected.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onToggle(opt)}
            className={`rounded-full border px-3 py-1.5 text-[12px] transition ${
              active
                ? "border-gold-500 bg-gold-500/15 text-gold-300"
                : "border-base-700 text-base-400 hover:border-base-600 hover:text-base-200"
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}
