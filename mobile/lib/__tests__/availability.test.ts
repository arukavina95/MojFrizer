import { izracunajSlobodneSlotove } from "../availability";

describe("izracunajSlobodneSlotove", () => {
  it("vraća sve slotove unutar radnog vremena kad nema drugih ograničenja", () => {
    const slotovi = izracunajSlobodneSlotove({
      radnoVrijeme: { od: "09:00", do: "10:00" },
      trajanjeMin: 30,
    });
    expect(slotovi).toEqual(["09:00", "09:15", "09:30"]);
  });

  it("vraća prazan niz kad frizer ne radi taj dan", () => {
    const slotovi = izracunajSlobodneSlotove({
      radnoVrijeme: null,
      trajanjeMin: 30,
    });
    expect(slotovi).toEqual([]);
  });

  it("vraća prazan niz kad trajanje usluge ne stane u radno vrijeme", () => {
    const slotovi = izracunajSlobodneSlotove({
      radnoVrijeme: { od: "09:00", do: "09:20" },
      trajanjeMin: 30,
    });
    expect(slotovi).toEqual([]);
  });

  it("uključuje rubni slot koji završava točno na kraju radnog vremena", () => {
    const slotovi = izracunajSlobodneSlotove({
      radnoVrijeme: { od: "16:00", do: "17:00" },
      trajanjeMin: 30,
    });
    expect(slotovi).toContain("16:30");
    expect(slotovi).not.toContain("16:45");
  });

  it("izuzima slotove koji se preklapaju s pauzom", () => {
    const slotovi = izracunajSlobodneSlotove({
      radnoVrijeme: { od: "09:00", do: "11:00" },
      pauze: [{ od: "10:00", do: "10:30" }],
      trajanjeMin: 30,
    });
    expect(slotovi).not.toContain("09:45");
    expect(slotovi).not.toContain("10:00");
    expect(slotovi).not.toContain("10:15");
    expect(slotovi).toContain("10:30");
  });

  it("dopušta slot koji se nastavlja odmah nakon postojeće rezervacije (bez preklapanja)", () => {
    const slotovi = izracunajSlobodneSlotove({
      radnoVrijeme: { od: "09:00", do: "11:00" },
      rezervacije: [{ od: "09:00", do: "10:00" }],
      trajanjeMin: 30,
    });
    expect(slotovi).toContain("10:00");
    expect(slotovi).not.toContain("09:45");
  });

  it("izuzima slotove koji se djelomično preklapaju s postojećom rezervacijom", () => {
    const slotovi = izracunajSlobodneSlotove({
      radnoVrijeme: { od: "09:00", do: "12:00" },
      rezervacije: [{ od: "10:00", do: "11:00" }],
      trajanjeMin: 45,
    });
    // 09:15-10:00 se ne preklapa, ali 09:30-10:15 bi se preklopio
    expect(slotovi).toContain("09:15");
    expect(slotovi).not.toContain("09:30");
    expect(slotovi).not.toContain("09:45");
    expect(slotovi).not.toContain("10:00");
    expect(slotovi).toContain("11:00");
  });

  it("kombinira više pauza i rezervacija istovremeno", () => {
    const slotovi = izracunajSlobodneSlotove({
      radnoVrijeme: { od: "09:00", do: "13:00" },
      pauze: [{ od: "12:00", do: "12:30" }],
      rezervacije: [
        { od: "09:00", do: "09:30" },
        { od: "10:00", do: "10:15" },
      ],
      trajanjeMin: 15,
    });
    expect(slotovi).not.toContain("09:00");
    expect(slotovi).not.toContain("09:15");
    expect(slotovi).toContain("09:30");
    expect(slotovi).not.toContain("10:00");
    expect(slotovi).toContain("10:15");
    expect(slotovi).not.toContain("12:00");
    expect(slotovi).not.toContain("12:15");
    expect(slotovi).toContain("12:30");
    expect(slotovi).toContain("12:45");
  });

  it("poštuje prilagođenu granularnost", () => {
    const slotovi = izracunajSlobodneSlotove({
      radnoVrijeme: { od: "09:00", do: "10:00" },
      trajanjeMin: 30,
      granularnostMin: 30,
    });
    expect(slotovi).toEqual(["09:00", "09:30"]);
  });

  it("vraća prazan niz za nultu ili negativnu trajanje", () => {
    expect(
      izracunajSlobodneSlotove({ radnoVrijeme: { od: "09:00", do: "10:00" }, trajanjeMin: 0 })
    ).toEqual([]);
  });
});
