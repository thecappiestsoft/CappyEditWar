# CappyEditWar

🌐 **Opis, zrzuty ekranu i wskazówki dla nauczycieli:** [CappyEditWar na CappySoft.pl](https://cappysoft.pl/2026/12/26/cappyeditwar/)

**Cała klasa pisze jeden artykuł w Kapipedii, a każda osoba ma tajną rolę: autor, weryfikator, lobbysta albo wandal.** Nad wszystkim czuwa nadredaktorka Kapi z kubkiem melisy. Na koniec otwiera historię zmian i zaczyna śledztwo. Dla klas 7–8 i szkoły średniej: język polski, historia, WOS, informatyka, edukacja medialna.

Działa w przeglądarce, bez kont i bez instalacji, po polsku i angielsku. Bez telefonów działa też offline z jednego pliku [`dist/CappyEditWar.html`](dist/CappyEditWar.html): Kapi pokazuje gotową historię zmian, a śledztwo prowadzicie na głos.

*English: the whole class writes one encyclopedia article and everyone has a secret role. The whole app is available in English (EN button).*

## Lekcja (około 45 minut)

1. Otwórz stronę na komputerze przy rzutniku, wybierz temat i kliknij **Zacznij lekcję**. Uczniowie skanują kod QR (do 60 osób). Laptopy są wygodniejsze od telefonów.
2. **Kapi.** Klasa głosuje, jak surowa ma być nadredaktorka.
3. **Czytanie źródeł.** Każda osoba dostaje rolę i cztery karty źródeł. Nie wiadomo, które są wiarygodne: trzeba to ocenić po autorze, dacie i tonie.
4. **Pisanie.** Poprawianie akapitów, przypisy, historia zmian z cofaniem. Na rzutniku artykuł i strumień zmian bez nazwisk.
5. **Śledztwo.** Kapi pokazuje do ośmiu zmian, klasa głosuje: rzetelna, lobbing czy wandalizm.
6. **Ujawnienie i ocena.** Co naprawdę zrobiły zmiany, wynik artykułu, a po kliknięciu słowa rola osoby, która je wpisała.
7. **Naprawianie.** Wszyscy poprawiają artykuł. Od 75 punktów trafia na Tablicę zaufania.

Klawisze: **N** dalej, **P** pauza, **M** minuta więcej, **S** Kapi mówi, **T** panel nauczyciela, **F** pełny ekran.

| Rola | Na 24 osoby | Punkty za |
|---|---|---|
| Autor | 12 | zdania z przypisem, które przetrwały |
| Weryfikator | 6 | trafne oznaczenia i cofnięte manipulacje |
| Lobbysta | 4 | tezę, która przetrwała i nie została rozpoznana |
| Wandal | 2 | drobne błędy, które przetrwały i nie zostały rozpoznane |

Proporcje można zmienić na ekranie startowym. Punkty każda osoba widzi tylko u siebie; na rzutniku jest średnia roli.

## Kapi

Pyta „Skąd to wiesz?” przy zdaniu bez źródła, podkreśla słowa wartościujące i zwraca uwagę na słabe źródła. Po kilku cofnięciach w jednej sekcji w ciągu 2 minut ogłasza wojnę edycyjną i zamyka sekcję. Kubek drży tym mocniej, im mniej można ufać artykułowi. To zwykłe reguły, bez sztucznej inteligencji.

| Surowość | Pyta o źródło po | Wojna edycyjna | Zamknięcie |
|---|---|---|---|
| Łagodna | 60 s | 4 cofnięcia | 60 s |
| Rzeczowa | 30 s | 3 cofnięcia | 90 s |
| Bezlitosna | 10 s | 2 cofnięcia | 120 s |

**Wynik 0–100:** zdania z przypisem 30, jakość źródeł 30, neutralny język 20, poprawność 20 (każda manipulacja, która przetrwała, zabiera 5 punktów).

## Bezpieczeństwo

- Filtr zatrzymuje wulgaryzmy, adresy i numery telefonów. **Nie jest nieomylny.** W panelu można usunąć każdą zmianę: jej treść znika z artykułu i z historii na telefonach.
- Opcja „każda zmiana czeka na moją zgodę” zatrzymuje wszystko do zatwierdzenia. Najwygodniej dołączyć własnym telefonem i oznaczyć go w panelu jako telefon osoby prowadzącej.
- Telefon dostaje wyłącznie własną rolę. Autorstwo zmian nigdy nie opuszcza komputera przy rzutniku; po ujawnieniu widać tylko role.
- Nie piszcie o prawdziwych, żyjących osobach.
- Pokój prowadzi [CappyRoom](https://github.com/thecappiestsoft/CappyRoom): bez kont, z wylosowanymi pseudonimami i szyfrowaniem. Lekcja i Tablica zaufania są zapisane tylko w przeglądarce prowadzącego.

## Własny pakiet źródeł

Na ekranie startowym **Pobierz wybrany jako wzór (JSON)**, zmień treść w edytorze tekstu i wczytaj plik. Każdy tekst to napis albo para `{ "pl": "…", "en": "…" }`.

| Pole | Znaczenie |
|---|---|
| `title`, `about` | temat i krótki opis |
| `sections` | od 2 do 6 sekcji: `title` i `start` (akapity na początek) |
| `sources` | od 4 do 20 kart: `title`, `author`, `date`, `text`, `rel` (`high`, `outdated`, `biased`, `fake`), `hint` |
| `lobby` | tezy: `thesis` i `keys` (początki słów, po których poznajemy tezę) |
| `facts` | podpowiedzi dla wandala |
| `demo` | gotowa historia zmian do gry bez telefonów (nieobowiązkowa) |

W pakiecie „Bitwa pod Grunwaldem” fakty są prawdziwe, a autorzy kart i dwa teksty źródłowe („List rycerza Zakonu”, „SzokNews24”) wymyślone.

## Co warto wiedzieć

- Lobbing poznajemy po słowach z tezy, a wandalizm po zmianach słów i liczb zrobionych przez wandala. To przybliżenie, dlatego na ekranie ujawnienia można poprawić rodzaj każdej zmiany.
- Akapit jest zajęty przez minutę. Potem można go jeszcze wysłać, o ile nikt nie był szybszy.
- Zmiany pojawiają się z losowym opóźnieniem 1–4 s, żeby nie było widać, kto wysłał. Można to wyłączyć w panelu.
- Zmierzone w Chrome na jednym komputerze, 60 osób przez przekaźnik, bez tego opóźnienia: zmiana jest u innych zwykle po 0,3 s, żadna nie zginęła. Próba trwała pół minuty, nie całą lekcję.
- Nie sprawdzono na prawdziwych telefonach w klasie, w sieci szkolnej ani w Safari i Firefoksie.
- Poza zakresem tej wersji: strona dyskusji, edytor pakietów, bot-lobbysta, tryb solo, dwie redakcje naraz.

## Dla programistów

Czysty JavaScript, bez zależności. `node tools/bundle.js` składa jeden plik, `node tools/test.js` sprawdza silnik, `node tools/room-test.js` całą lekcję w Chrome z telefonami przez lokalny przekaźnik.

## Program na Windows, macOS i Linux

Gotowe wersje, które działają bez internetu i przeglądarki, są w [wydaniach](https://github.com/thecappiestsoft/CappyEditWar/releases/latest). Nie mają płatnego podpisu, więc przy pierwszym uruchomieniu system pokaże ostrzeżenie.

Buduje je GitHub Actions z folderu [`desktop/`](desktop): podnieś wersję w `desktop/package.json`, scal zmianę i dodaj tag z tym samym numerem, np. `v1.0.1`. Paczki trafią do szkicu wydania.

## Licencja

MIT, © 2026 [CappySoft.pl](https://cappysoft.pl). Przy tworzeniu pomagała sztuczna inteligencja.
