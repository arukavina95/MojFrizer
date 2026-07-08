export type Interval = { od: string; do: string };

export type IzracunajSlobodneSlotoveInput = {
  radnoVrijeme: Interval | null;
  pauze?: Interval[];
  rezervacije?: Interval[];
  trajanjeMin: number;
  granularnostMin?: number;
};

function vrijemeUMinute(vrijeme: string): number {
  const [h, m] = vrijeme.split(":").map(Number);
  return h * 60 + m;
}

function minuteUVrijeme(minute: number): string {
  const h = Math.floor(minute / 60)
    .toString()
    .padStart(2, "0");
  const m = (minute % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

function sePreklapaju(aOd: number, aDo: number, bOd: number, bDo: number): boolean {
  return aOd < bDo && bOd < aDo;
}

export function izracunajSlobodneSlotove({
  radnoVrijeme,
  pauze = [],
  rezervacije = [],
  trajanjeMin,
  granularnostMin = 15,
}: IzracunajSlobodneSlotoveInput): string[] {
  if (!radnoVrijeme || trajanjeMin <= 0) return [];

  const radOd = vrijemeUMinute(radnoVrijeme.od);
  const radDo = vrijemeUMinute(radnoVrijeme.do);
  if (radDo <= radOd) return [];

  const zauzeto = [...pauze, ...rezervacije].map((i) => ({
    od: vrijemeUMinute(i.od),
    do: vrijemeUMinute(i.do),
  }));

  const slotovi: string[] = [];

  for (let start = radOd; start + trajanjeMin <= radDo; start += granularnostMin) {
    const kraj = start + trajanjeMin;
    const slobodno = zauzeto.every((z) => !sePreklapaju(start, kraj, z.od, z.do));
    if (slobodno) {
      slotovi.push(minuteUVrijeme(start));
    }
  }

  return slotovi;
}
