/**
 * Shared numeric input helpers for Linkoteq engineering module workspaces.
 * Preserves intermediate user editing states ("", "-", "0.", "-0.") while
 * stripping stray leading zeros when typing directly after "0" (e.g. "0100" -> "100").
 */

export function normalizeNumericDraft(raw: string): string {
  if (raw === "" || raw === "-" || raw === "." || raw === "-.") {
    return raw;
  }
  // Replace leading zero before another digit (e.g. "01" -> "1", "0100" -> "100", "-05" -> "-5"),
  // while preserving valid decimals like "0.", "0.35", "-0.5", and single "0".
  return raw.replace(/^(-?)0+(?=\d)/, "$1");
}

export function parseNumericDraftRecord<K extends string>(
  draft: Record<K, string>,
  keys: readonly K[],
): Record<K, number> {
  const parsed = {} as Record<K, number>;
  for (const key of keys) {
    const raw = (draft[key] ?? "").trim();
    if (!raw || raw === "-" || raw === "." || raw === "-.") {
      throw new Error("Enter valid numeric values for all fields.");
    }
    const num = Number(raw);
    if (!Number.isFinite(num)) {
      throw new Error(`Invalid numeric value for ${key}.`);
    }
    parsed[key] = num;
  }
  return parsed;
}
