// Centralizirani hrvatski tekstovi aplikacije (radi kasnijeg prijevoda).

export const strings = {
  auth: {
    prijavaNaslov: "Prijava",
    registracijaNaslov: "Registracija",
    email: "E-mail",
    lozinka: "Lozinka",
    ime: "Ime",
    prezime: "Prezime",
    telefon: "Telefon",
    prijaviSe: "Prijavi se",
    registrirajSe: "Registriraj se",
    prijaviSeGoogle: "Prijavi se putem Googlea",
    nemasRacun: "Nemaš račun? Registriraj se",
    imasRacun: "Već imaš račun? Prijavi se",
  },
  tabs: {
    pocetna: "Početna",
    usluge: "Usluge",
    termini: "Moji termini",
    profil: "Profil",
  },
  pocetna: {
    naslov: "Dobrodošli",
    rezervirajTermin: "Rezerviraj termin",
    sljedeciTermin: "Sljedeći termin",
    promocije: "Promocije",
  },
  usluge: {
    naslov: "Usluge",
    dodajURezervaciju: "Dodaj u rezervaciju",
  },
  frizeri: {
    naslov: "Odabir frizera",
    bilokojiFrizer: "Bilo koji frizer",
  },
  termin: {
    naslov: "Odabir termina",
  },
  sazetak: {
    naslov: "Sažetak rezervacije",
    ukupnoTrajanje: "Ukupno trajanje",
    ukupnaCijena: "Ukupna cijena",
    napomena: "Napomena",
    potvrdi: "Potvrdi rezervaciju",
  },
  mojiTermini: {
    naslov: "Moji termini",
    nadolazeci: "Nadolazeći",
    prosli: "Prošli",
    otkazi: "Otkaži",
    izmijeni: "Izmijeni",
  },
  profil: {
    naslov: "Profil",
    postavkeNotifikacija: "Postavke notifikacija",
    odjava: "Odjava",
  },
  info: {
    naslov: "Info i kontakt",
    adresa: "Adresa",
    radnoVrijeme: "Radno vrijeme",
    telefon: "Telefon",
  },
} as const;
