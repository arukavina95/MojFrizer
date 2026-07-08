import { prevediGresku } from "../prijevod-gresaka";

describe("prevediGresku", () => {
  it("prevodi poznate Supabase Auth poruke", () => {
    expect(prevediGresku("Invalid login credentials")).toBe("Neispravan e-mail ili lozinka.");
    expect(prevediGresku("User already registered")).toBe("Korisnik s tom e-mail adresom već postoji.");
  });

  it("vraća generičnu poruku kad je ulaz prazan", () => {
    expect(prevediGresku(undefined)).toBe("Došlo je do greške. Pokušajte ponovno.");
    expect(prevediGresku(null)).toBe("Došlo je do greške. Pokušajte ponovno.");
  });

  it("vraća izvornu poruku kad prijevod ne postoji", () => {
    expect(prevediGresku("Neka nepoznata greška")).toBe("Neka nepoznata greška");
  });
});
