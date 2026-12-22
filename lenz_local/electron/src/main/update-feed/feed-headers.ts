import type { OsLabel, PlatformLabel } from "../system-labels.ts"

/** The only headers Lenz Research's feed gets (contract 05, part A); an unknown label is left out. */
export function feedHeaders(facts: {
  version: string
  platform: PlatformLabel | null
  os: OsLabel | null
}): Record<string, string> {
  return {
    "X-Lenz-Version": facts.version,
    ...(facts.platform ? { "X-Lenz-Platform": facts.platform } : {}),
    ...(facts.os ? { "X-Lenz-OS": facts.os } : {}),
  }
}
