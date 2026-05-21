export type MoonPhase =
  | "New Moon"
  | "Waxing Crescent"
  | "First Quarter"
  | "Waxing Gibbous"
  | "Full Moon"
  | "Waning Gibbous"
  | "Last Quarter"
  | "Waning Crescent";

export type MoonPhaseInfo = {
  phase: MoonPhase;
  phaseIndex: number;
  illumination: number;
  ageDays: number;
};

const synodicMonth = 29.530588853;
const knownNewMoonUtc = Date.UTC(2000, 0, 6, 18, 14, 0);

export function getMoonPhase(dateIso: string): MoonPhaseInfo {
  const date = new Date(`${dateIso}T12:00:00.000Z`);
  const daysSinceKnownNewMoon = (date.getTime() - knownNewMoonUtc) / 86_400_000;
  const ageDays = ((daysSinceKnownNewMoon % synodicMonth) + synodicMonth) % synodicMonth;
  const phaseIndex = ageDays / synodicMonth;
  const illumination = Math.round(((1 - Math.cos(2 * Math.PI * phaseIndex)) / 2) * 100);

  return {
    phase: phaseNameFromIndex(phaseIndex),
    phaseIndex: Number(phaseIndex.toFixed(4)),
    illumination,
    ageDays: Number(ageDays.toFixed(2))
  };
}

function phaseNameFromIndex(index: number): MoonPhase {
  if (index < 0.03 || index >= 0.97) return "New Moon";
  if (index < 0.22) return "Waxing Crescent";
  if (index < 0.28) return "First Quarter";
  if (index < 0.47) return "Waxing Gibbous";
  if (index < 0.53) return "Full Moon";
  if (index < 0.72) return "Waning Gibbous";
  if (index < 0.78) return "Last Quarter";
  return "Waning Crescent";
}
