/* CappyEditWar – co mówi nadredaktorka Kapi. Bez AI: wyzwalacz i kilka wersji po kolei. mood: calm | happy | sad | wow | sulky */
(function (G) {
'use strict';
const C = G.CEW, l = (mood, pl, en) => ({ mood, pl, en });
const LINES = {
  lobby: [l('happy', 'Dzień dobry, jestem Kapi, nadredaktorka Kapipedii. Marzy mi się artykuł, któremu można zaufać.', 'Hello, I am Kapi, editor-in-chief of Kapipedia. I dream of an article you can trust.')],
  sev: [l('calm', 'Jak surowa mam być? Uprzedzam: na wykrzykniki mam alergię.', 'How strict should I be? A warning: I am allergic to exclamation marks.')],
  read: [l('calm', 'Każdy ma tajną rolę i kilka źródeł. Sprawdźcie, kto je napisał, kiedy i po co.', 'Everyone has a secret role and a few sources. Check who wrote them, when and why.')],
  write: [l('happy', 'Redakcja otwarta! To znaczy: otwarta. Bez wykrzyknika.', 'The newsroom is open! I mean: open. No exclamation mark.')],
  demo: [l('calm', 'Pokażę wam historię jednego artykułu. Patrzcie uważnie, nie każdy autor miał dobre zamiary.', 'I will show you the history of one article. Watch closely, not every author meant well.')],
  demoend: [l('calm', 'To już wszystkie zmiany. Macie podejrzenia? Zaraz zaczniemy śledztwo.', 'That was the last change. Any suspicions? The investigation is about to start.')],
  cite: [l('calm', 'Skąd to wiesz? W sekcji „{s}” czeka zdanie bez źródła.', 'How do you know? There is a sentence without a source in “{s}”.'), l('calm', 'Ładne zdanie w sekcji „{s}”. Jeszcze ładniejsze byłoby z przypisem.', 'A nice sentence in “{s}”. It would be even nicer with a source.')],
  word: [l('wow', 'Kubek mi zadrżał. W sekcji „{s}” ktoś napisał „{w}”. Czy to fakt, czy opinia?', 'My mug just shook. Someone wrote “{w}” in “{s}”. Is that a fact or an opinion?'), l('sulky', '„{w}”? W encyklopedii? Sprawdźcie sekcję „{s}”.', '“{w}”? In an encyclopedia? Check “{s}”.')],
  source: [l('sad', 'Ktoś powołał się na źródło numer {n}. Kto je napisał i co chciał osiągnąć?', 'Someone cited source number {n}. Who wrote it, and what did they want?')],
  cut: [l('wow', 'Z sekcji „{s}” zniknęło sporo tekstu. Przeczytajcie opis tej zmiany.', 'A lot of text has gone from “{s}”. Read the note on that change.')],
  war: [l('sulky', 'Wojna edycyjna! Zamykam sekcję „{s}” na chwilę. Porozmawiajcie, zamiast się cofać.', 'Edit war! I am closing “{s}” for a while. Talk to each other instead of reverting.')],
  peace: [l('calm', 'Sekcja „{s}” znów jest otwarta. Udało się dogadać?', '“{s}” is open again. Did you reach an agreement?')],
  good: [l('happy', 'Przypis do przypisu i melisa stygnie spokojnie. Tak trzymać.', 'Source after source, and my lemon balm tea is calm. Keep going.')],
  soon: [l('wow', 'Została minuta. Sprawdźcie liczby i daty.', 'One minute left. Check the numbers and dates.')],
  hunt: [l('calm', 'Zamykam edycję. Przejrzymy historię zmian. Co to było: rzetelna praca, lobbing czy wandalizm?', 'Editing is closed. Let’s go through the history. Was it honest work, lobbying or vandalism?')],
  huntnone: [l('calm', 'Nikt nic nie zmienił, więc nie ma czego sprawdzać. To też się zdarza w redakcjach.', 'Nobody changed anything, so there is nothing to investigate. It happens in newsrooms too.')],
  seen: [l('calm', 'Tak uważa klasa. Prawdę poznamy za chwilę.', 'That is what the class thinks. We will learn the truth in a moment.')],
  fooled: [l('wow', 'Mnie też oszukano. To było dobre. Zobaczmy, jak to zrobiono.', 'I was fooled too. That was good. Let’s see how it was done.')],
  caught: [l('happy', 'Żadna manipulacja nie umknęła waszej uwadze. Zatrudniam was wszystkich.', 'No manipulation escaped you. You are all hired.')],
  clean: [l('happy', 'W tym śledztwie nie było ani lobbingu, ani wandalizmu. Podejrzliwość też trzeba umieć odłożyć.', 'There was no lobbying or vandalism here. Knowing when to stop suspecting matters too.')],
  high: [l('happy', '{t} punktów na 100. Temu artykułowi prawie można zaufać.', '{t} points out of 100. This article is almost trustworthy.')],
  mid: [l('calm', '{t} punktów na 100. Są źródła, są też dziury. Naprawimy to razem.', '{t} points out of 100. It has sources and it has gaps. Let’s fix it together.')],
  low: [l('sad', '{t} punktów na 100. Melisa mi się wylała. Poprawmy to wspólnie.', '{t} points out of 100. I have spilled my tea. Let’s put it right together.')],
  fix: [l('calm', 'Teraz wszyscy jesteście redakcją. Zaznaczyłam miejsca, które trzeba naprawić.', 'Now you are all editors. I have marked the places that need fixing.')],
  pinned: [l('happy', 'Wzruszyłam się. {t} punktów. Przypinam ten artykuł na Tablicy zaufania.', 'I am touched. {t} points. I am pinning this article to the Trust Board.')],
  notyet: [l('calm', '{t} punktów. Na Tablicę zaufania trzeba {g}. Prawdziwe artykuły też powstają latami.', '{t} points. The Trust Board needs {g}. Real articles take years too.')]
};
const MORE = [l('calm', 'Dobre pytanie do źródła: kto na tym zarabia?', 'A good question for a source: who makes money from this?'), l('calm', 'Historia zmian pamięta wszystko. Programiści też takiej używają.', 'The change history remembers everything. Programmers use one too.'), l('happy', 'Opinia nie jest zła. Po prostu trzeba napisać, czyja jest.', 'An opinion is not a bad thing. Just say whose it is.'), l('calm', 'Stare źródło nie musi kłamać. Mogło się zestarzeć.', 'An old source need not lie. It may just be out of date.')];
const turn = {};
/** Kwestia na dany wyzwalacz; x wypełnia miejsca {s}, {w}, {n}, {t}, {g}. */
function line(k, x = {}) { const a = LINES[k]; if (!a) return null; const i = turn[k] = ((turn[k] === undefined ? -1 : turn[k]) + 1) % a.length, f = t => t.replace(/\{(\w)\}/g, (_, c) => x[c] === undefined ? '' : String(x[c])); return { mood: a[i].mood, pl: f(a[i].pl), en: f(a[i].en) }; }
C.kapi = { LINES, MORE, line, say: v => C.L(v.pl, v.en) };
})(typeof window !== 'undefined' ? window : globalThis);
