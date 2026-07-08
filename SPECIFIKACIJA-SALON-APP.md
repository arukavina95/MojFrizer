# Specifikacija projekta: Aplikacija za rezervaciju termina u frizerskom salonu

> **Upute za Claude:** Ovaj dokument je kompletna specifikacija projekta. Radi korak po korak, fazu po fazu.
> Nakon svake faze zaustavi se, sažmi što je napravljeno i pitaj smijemo li dalje.
> Ne preskači faze. Ako nešto nije definirano, predloži rješenje i pitaj za potvrdu prije implementacije.

---

## 1. Cilj projekta

Izraditi **web i mobilnu aplikaciju za rezervaciju termina u frizerskom salonu**, inspiriranu aplikacijom tipa "Green Room" (salon booking app). Aplikacija ima dvije strane:

1. **Klijentska strana** — pregled usluga, odabir frizera, rezervacija slobodnog termina, podsjetnici.
2. **Operativna (admin) strana za salon** — upravljanje rezervacijama, rasporedima frizera, uslugama i klijentima.

Bonus (kasnija faza): mini igra (Snake) s mjesečnom ljestvicom kao gamification element za zadržavanje korisnika.

---

## 2. Tehnološki stack

| Sloj | Tehnologija |
|---|---|
| Mobilna aplikacija | React Native + **Expo** (iOS i Android iz jedne baze koda) |
| Web aplikacija / admin panel | React (Vite) ili Next.js |
| Backend / baza | **Firebase** — Firestore, Authentication, Cloud Functions |
| Push notifikacije | Expo Notifications + Firebase Cloud Messaging |
| Server state | React Query (TanStack Query) |
| Navigacija (mobile) | Expo Router |
| Stiliziranje | Mobilna: StyleSheet/NativeWind; Web: Tailwind CSS |

**Napomena:** Ako je jednostavnije, umjesto Firebasea može se koristiti Supabase (PostgreSQL) — predloži i obrazloži izbor u Fazi 1, ali defaultno koristi Firebase/Firestore.

---

## 3. Korisničke uloge

1. **Gost** — može pregledati usluge, cijene i frizere, ali za rezervaciju se mora registrirati/prijaviti.
2. **Klijent** — registrirani korisnik; rezervira, otkazuje i mijenja svoje termine, prima podsjetnike, vidi povijest rezervacija.
3. **Frizer (staff)** — vidi svoj raspored i termine za dan/tjedan.
4. **Admin (vlasnik salona)** — puna kontrola: usluge, cijene, frizeri, radna vremena, sve rezervacije, klijenti, promocije.

---

## 4. Model podataka (Firestore kolekcije)

```
users/
  {userId}: ime, prezime, email, telefon, role (client|staff|admin),
            pushToken, createdAt

services/                      # kategorije i usluge
  {serviceId}: naziv, kategorija (npr. "Muško šišanje", "Žensko", "Bojanje", "Brada"),
               opis, trajanjeMin, cijena, aktivna (bool),
               varijacije: [ { naziv, trajanjeMin, cijena } ],
               zahtijevaKonzultaciju (bool)   # npr. bojanje

staff/
  {staffId}: ime, fotoURL, bio, uslugeKojeRadi: [serviceId],
             radnoVrijeme: { pon: {od, do}, uto: {...}, ... },
             pauze: [ { dan, od, do } ],
             godisnjiOdmori: [ { odDatuma, doDatuma } ],
             aktivan (bool)

bookings/
  {bookingId}: userId, staffId,
               stavke: [ { serviceId, varijacija, trajanjeMin, cijena } ],
               datum, vrijemeOd, vrijemeDo,          # izračunato iz ukupnog trajanja
               ukupnoTrajanjeMin, ukupnaCijena,
               status (pending|confirmed|cancelled|completed|no_show),
               napomenaKlijenta, createdAt, updatedAt

salonSettings/
  general: naziv, adresa, telefon, radnoVrijemeSalona,
           minimalnaNajavaSati (npr. 2h unaprijed),
           maxDanaUnaprijed (npr. 30 dana),
           pravilaOtkazivanja (npr. do 24h prije)

promotions/
  {promoId}: naslov, opis, vrijediOd, vrijediDo, slikaURL

scores/                        # za Snake igru (kasnija faza)
  {scoreId}: userId, ime, rezultat, mjesec, createdAt
```

---

## 5. Ključna poslovna logika — rezervacije

Ovo je srce aplikacije. Implementiraj pažljivo:

1. **Košarica rezervacije:** klijent može dodati više usluga u jednu rezervaciju (npr. šišanje + pranje + brada). Ukupno trajanje = zbroj trajanja svih stavki. Prikaži ukupno trajanje i cijenu prije potvrde.
2. **Izračun slobodnih termina:** za odabranog frizera i datum generiraj slotove (granularnost 15 min) unutar njegovog radnog vremena, izuzmi pauze, godišnje odmore i postojeće rezervacije. Termin je slobodan samo ako **cijelo ukupno trajanje** stane u slobodni prostor.
3. **Sprječavanje dvostrukih rezervacija (race condition):** rezervaciju kreiraj kroz Firestore transakciju ili Cloud Function koja ponovno provjeri dostupnost prije upisa. Dva korisnika ne smiju rezervirati isti slot.
4. **Validacije za složene usluge:** usluge označene s `zahtijevaKonzultaciju` (npr. bojanje) prikazuju upozorenje/dodatni korak ili traže potvrdu salona (status `pending` dok admin ne potvrdi).
5. **Pravila otkazivanja:** klijent može otkazati/promijeniti termin samo do X sati prije (iz `salonSettings`). Nakon toga samo poziv salonu.
6. **Podsjetnici:** push notifikacija odmah po potvrdi rezervacije + podsjetnik 24h i 2h prije termina (Cloud Function na scheduleru).

---

## 6. Ekrani — klijentska mobilna aplikacija

1. **Onboarding/Prijava** — registracija (email + lozinka, opcionalno Google prijava), unos imena i telefona.
2. **Početna** — istaknute usluge, promocije, brzi gumb "Rezerviraj termin", sljedeći nadolazeći termin korisnika.
3. **Usluge** — kategorije → lista usluga s cijenom i trajanjem → detalji usluge s varijacijama → "Dodaj u rezervaciju".
4. **Odabir frizera** — samo frizeri koji rade odabrane usluge; kartice s fotografijom i biografijom; opcija "Bilo koji frizer".
5. **Odabir termina** — kalendar + lista slobodnih slotova za odabrani dan.
6. **Košarica / Sažetak rezervacije** — stavke, frizer, datum i vrijeme, ukupno trajanje i cijena, napomena, gumb Potvrdi.
7. **Moji termini** — nadolazeći i prošli; otkazivanje i izmjena (uz pravila otkazivanja).
8. **Profil** — podaci, postavke notifikacija, odjava.
9. **Info/Kontakt** — adresa s kartom, telefon, radno vrijeme, društvene mreže.
10. **(Kasnije) Snake igra** — igra + osobni highscore + mjesečna i ukupna ljestvica.

---

## 7. Admin panel (web)

1. **Dashboard** — današnji termini, broj rezervacija, otkazivanja, zauzetost po frizeru.
2. **Kalendar rezervacija** — dnevni/tjedni prikaz po frizerima (stupci = frizeri); klik na termin otvara detalje; ručno dodavanje rezervacije (za telefonske rezervacije).
3. **Upravljanje rezervacijama** — potvrda pending rezervacija, promjena termina, otkazivanje, označavanje no-show/completed.
4. **Usluge** — CRUD nad kategorijama, uslugama, varijacijama, cijenama, trajanjima.
5. **Frizeri** — CRUD, radna vremena, pauze, godišnji odmori, koje usluge rade.
6. **Klijenti** — lista, povijest rezervacija, kontakt podaci.
7. **Promocije** — CRUD nad promocijama koje se prikazuju u aplikaciji.
8. **Postavke salona** — radno vrijeme, pravila otkazivanja, minimalna najava.

---

## 8. Sigurnost

- Firestore Security Rules: klijent čita/piše samo svoje rezervacije i profil; usluge, frizeri i promocije javno čitljivi; pisanje po uslugama/frizerima/postavkama samo za `admin`.
- Sva kritična logika (kreiranje rezervacije, provjera dostupnosti) ide kroz Cloud Functions, ne vjerovati klijentu.
- Validacija svih inputa (datumi, trajanja, telefonski broj).
- Ne spremati ništa osjetljivo u AsyncStorage osim auth tokena kroz službene SDK-ove.

---

## 9. Faze rada (Claude — radi ovim redoslijedom)

### Faza 1 — Postavljanje i model podataka
- Inicijaliziraj Expo projekt (TypeScript) i web/admin projekt.
- Postavi Firebase projekt, Auth i Firestore; definiraj TypeScript tipove za sve kolekcije iz točke 4.
- Postavi navigaciju (Expo Router) i osnovnu strukturu foldera.
- **Isporuka:** projekt se pokreće, prazni ekrani s navigacijom, tipovi definirani.

### Faza 2 — Autentikacija i profili
- Registracija, prijava, odjava; role u `users` kolekciji; ekran profila.
- **Isporuka:** korisnik se može registrirati, prijaviti i urediti profil.

### Faza 3 — Katalog usluga i frizera
- Prikaz kategorija, usluga, varijacija i frizera iz Firestorea; admin CRUD za usluge i frizere (web).
- **Isporuka:** salon može unijeti svoju stvarnu ponudu, klijent je vidi u aplikaciji.

### Faza 4 — Logika rezervacija (najvažnija faza)
- Košarica, izračun slobodnih slotova, transakcijsko kreiranje rezervacije, ekran "Moji termini", otkazivanje s pravilima.
- Napiši unit testove za funkciju izračuna slobodnih termina (preklapanja, pauze, rubni slučajevi na kraju radnog vremena).
- **Isporuka:** kompletan tok od odabira usluge do potvrđenog termina, bez mogućnosti duplog bookiranja.

### Faza 5 — Admin kalendar i operacije
- Dnevni/tjedni kalendar po frizerima, ručno dodavanje, potvrde, izmjene, statusi.
- **Isporuka:** salon može voditi cijeli dan kroz panel bez papira.

### Faza 6 — Push notifikacije
- Expo push tokeni, potvrda rezervacije, podsjetnici 24h i 2h prije (scheduled Cloud Function).
- **Isporuka:** klijent dobiva potvrdu i podsjetnike.

### Faza 7 — Poliranje i sadržaj
- Promocije, info/kontakt ekran, prazna stanja, loading skeletoni, error handling, hrvatski jezik svih poruka.
- **Isporuka:** aplikacija spremna za interno testiranje sa stvarnim salonom.

### Faza 8 (opcionalno) — Snake igra i ljestvica
- Jednostavna Snake igra, spremanje rezultata, mjesečna i ukupna ljestvica, reset mjeseca.
- **Isporuka:** gamification detalj s ljestvicom.

### Faza 9 — Objava
- EAS Build za Android (Google Play, jednokratno 25 USD) i iOS (Apple Developer, 99 USD/god).
- Privacy policy i uvjeti korištenja (obavezno za trgovine).
- Deploy admin panela na Vercel/Netlify.

---

## 10. Standardi koda

- TypeScript svugdje, strict mode.
- React Query za sav server state; nikakav fetch direktno u komponentama.
- Komponente male i ponovno iskoristive; poslovna logika u zasebnim modulima (npr. `lib/availability.ts`).
- Svi tekstovi u aplikaciji na hrvatskom, centralizirani u jednoj datoteci radi kasnijeg prijevoda.
- Commitovi po fazama, jasne poruke.

---

## 11. Definicija "gotovo" (Definition of Done)

Projekt je gotov kada:
- [ ] Klijent može od nule: registrirati se → odabrati usluge → frizera → termin → potvrditi → dobiti push potvrdu.
- [ ] Nemoguće je rezervirati zauzet ili preklapajući termin.
- [ ] Salon kroz admin panel upravlja uslugama, frizerima, rasporedima i rezervacijama.
- [ ] Podsjetnici stižu 24h i 2h prije termina.
- [ ] Aplikacija je buildana kroz EAS i spremna za slanje na Google Play i App Store.
