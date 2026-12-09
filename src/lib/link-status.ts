import type { Tone } from "./status";

export function linkStatus(l: { active: boolean; expires_at: string | null; max_uses: number | null; uses: number }): { label: string; tone: Tone; live: boolean } {
  if (!l.active) return { label: "Off", tone: "gray", live: false };
  if (l.expires_at && new Date(l.expires_at) < new Date()) return { label: "Expired", tone: "amber", live: false };
  if (l.max_uses != null && l.uses >= l.max_uses) return { label: "Used up", tone: "brown", live: false };
  return { label: "Active", tone: "green", live: true };
}
