// Supabase Auth (GoTrue) vraća poruke na engleskom - ovdje ih prevodimo na
// hrvatski. Nepoznate poruke prolaze kroz generičan fallback.

const PRIJEVODI: [RegExp, string][] = [
  [/invalid login credentials/i, "Neispravan e-mail ili lozinka."],
  [/user already registered/i, "Korisnik s tom e-mail adresom već postoji."],
  [/password should be at least/i, "Lozinka mora imati barem 6 znakova."],
  [/unable to validate email address/i, "Neispravan format e-mail adrese."],
  [/email not confirmed/i, "E-mail adresa još nije potvrđena."],
  [/for security purposes.*after \d+ seconds/i, "Prebrzo ste pokušali ponovno. Pričekajte malo pa pokušajte opet."],
  [/network request failed|failed to fetch/i, "Nema veze sa serverom. Provjerite internetsku vezu."],
];

export function prevediGresku(poruka: string | undefined | null): string {
  if (!poruka) return "Došlo je do greške. Pokušajte ponovno.";
  const podudaranje = PRIJEVODI.find(([regex]) => regex.test(poruka));
  return podudaranje ? podudaranje[1] : poruka;
}
