// Svenska — fallback-språk och källa för alla nycklar.
export const sv = {
  // Generellt
  back: "Tillbaka",
  loading: "Laddar…",
  save: "Spara",
  undo: "Ångra",
  genericError: "Något gick fel",

  // Startsida
  stats: "Statistik",
  settings: "Inställningar",

  // Ny match

  // Färger

  // Spelskärm
  home: "Hem",
  notFoundTitle: "Sidan finns inte",
  notFoundBody: "Sidan du letar efter finns inte eller har flyttats.",
  rateNow: "Ge betyg",
  rateLater: "Senare",
  errorPageTitle: "Sidan kunde inte laddas",
  errorPageBody: "Något gick fel hos oss. Försök igen eller gå tillbaka till start.",
  tryAgain: "Försök igen",
  reconnecting: "Återansluter…",
  playAgain: "Spela igen",

  // Regler
  rulesTitle: "Regler",
  rulesSubtitle: "Så här spelar du Mr.B. Sudoku",
  rulesBasicsTitle: "Grundregler",
  rulesToolsTitle: "Verktyg",
  rulesSavingTitle: "Sparande",

  // Inställningar
  settingsTitle: "Inställningar",
  yourName: "Ditt namn",
  haptics: "Vibration",
  languageLabel: "Språk",

  // Statistik
  statsTitle: "Statistik",
  statWins: "Vinster",

  resetStats: "Nollställ statistik",

  // Inloggning
  signIn: "Logga in",
  playerName: "Spelarnamn",

  // Online-lobby

  // Väntrum

  // Profil
  profileTitle: "Profil",
  profileSaved: "Profilen sparad",
  saveFailed: "Kunde inte spara",
  avatar: "Avatar",
  country: "Land",

  // Vänner

  // Topplista

  // Admin
  noAdmin: "Du har inte adminbehörighet.",

  // Serverfel (koder från online-funktionerna)
  errNameShort: "Namnet måste ha minst 2 tecken",
  errInvalidCountry: "Ogiltigt land",
  errBadAction: "Ogiltigt drag",
  errMissing: "Saknas",
  errRateLimited: "Vänta en stund innan du skickar igen",
  errForbidden: "Åtkomst nekad",
  statGamesShort: "Spelade",
  changeAvatar: "Byt bild",
  removeAvatar: "Ta bort",
  avatarSaved: "Profilbild sparad",
  avatarRemoved: "Profilbild borttagen",
  avatarLocalOnly: "Profilbilden gäller bara på den här enheten",
  adPrivacy: "Annonsinställningar",
  resetStatsConfirm: "Är du säker? All statistik raderas.",
  resetDone: "Statistik återställd",
  deleteData: "Radera mina uppgifter",
  deleteDataConfirm: "Radera permanent",
  deleteDataError: "Raderingen kunde inte slutföras. Kontrollera internetanslutningen och försök igen.",
  deleteDataDone: "Dina spelaruppgifter är raderade",
  deleteDataRestart: "Dina uppgifter har tagits bort från telefonen och våra aktiva spelarregister. Tryck OK för att börja om som en ny spelare.",
  cancel: "Avbryt",
  ok: "OK",
  deleteDataAcknowledge: "Jag förstår att detta inte kan ångras.",
  storeApple: "App Store",
  storeGoogle: "Google Play",
  appVersion: "Version {v}",
  firstPlayHint: "Börja här – spela direkt!",
  adPrivacyChange: "Ändra annonsval",
  adChoiceStorage: "Spara på enheten",
  adChoiceProfile: "Anpassade annonser",
  adChoiceUseProfile: "Använda annonsprofil",
  adChoiceAllowed: "Tillåtet",
  adChoiceDenied: "Nekat",
  adChoiceUnknown: "Okänt",
  adPrivacyFailed: "Det gick inte att öppna annonsvalen just nu",

  // Sudoku
  tagline: "Sudoku – 81 rutor, en lösning",
  rateTitle: "Gillar du Mr.B. Sudoku?",
  rateBody: "Du har löst flera Sudoku! Ett betyg hjälper oss enormt. 💛",
  rule1: "Fyll rutnätet så att varje rad, kolumn och 3×3-ruta innehåller siffrorna 1–9 exakt en gång.",
  rule2: "Varje pussel har exakt en lösning. Givna siffror kan inte ändras.",
  rule3: "Tryck på en ruta och sedan på en siffra. Felaktiga siffror markeras i rött. Det tredje felet avslutar spelet.",
  rule4: "Slå på Anteckningar för att skriva små kandidatsiffror i en ruta.",
  rule5: "Du kan ångra placerade siffror högst 3 gånger per spel, inte anteckningar eller ledtrådar.",
  rule7: "Du kan få högst 3 ledtrådar per spel. Varje ledtråd fyller en rätt siffra efter en frivillig annons med bekräftad belöning. Utan belöning förbrukas ingen ledtråd. Ett löst spel med ledtråd räknas som spelat, men inte som vinst, felfritt eller bästa tid.",
  rule6: "Spelet sparas automatiskt. Du kan ha upp till 10 pågående spel.",
  statPlayed: "Spelade",
  adsOffInfo: "Mr.B. Sudoku visar annonser från Google. Du kan ändra dina annonsval här nedan.",
  deleteDataDescription: "Ditt namn, profilbild, statistik och sparade spel raderas från telefonen och servern. Fortsätter du spela skapas en ny spelaridentitet.",
  storeSoon: "Mr.B. Sudoku finns snart i App Store och Google Play.",
  webOnlyTitle: "Mr.B. Sudoku spelas i appen",
  webOnlyBody: "Ladda ner appen gratis och lös Sudoku i sju nivåer – även utan internet.",
  newGame: "Nytt spel",
  newGameTitle: "Nytt spel",
  chooseLevel: "Välj nivå",
  givensN: "{n} givna siffror",
  startGame: "Starta",
  resumeGame: "Fortsätt pågående spel",
  levelEasy: "Lätt",
  levelMedium: "Medel",
  levelHard: "Svår",
  levelExpert: "Expert",
  levelUltra: "Ultraexpert",
  levelImpossible: "Omöjlig",
  levelMaster: "Mr.B Världsmästare",
  lockedNeed: "Klara {n} till på {level}",
  levelUnlocked: "Ny nivå upplåst: {level}",
  rules: "Regler",
  gameHelp: "Spelhjälp",
  darkBoard: "Mörk bricka",
  darkBoardDesc: "Mörkare färger för kvällsspel",
  newRecord: "Nytt rekord!",
  previousBest: "Tidigare bästa: {time}",
  statBestTime: "Bästa tid",
  statAvgTime: "Snittid",
  statsNote: "Spelade räknar bara färdiga spel. Vinst = löst utan ledtråd.",
  statsAllTime: "Totalt",
  statsMineTitle: "Din statistik",
  statsMineSubtitle: "Alla dina avslutade spel sedan start, på den här enheten",
  hofGamesTitle: "Månadens flitigaste",
  hofGamesSubtitle: "Flest lösta Sudoku den här månaden",
  hofGames: "spel",
  hofEmpty: "Ingen har löst något Sudoku än den här månaden",
  mistakes: "Fel",
  level: "Nivå",
  pause: "Pausa",
  time: "Tid",
  resume: "Fortsätt",
  paused: "Pausat",
  tapToResume: "Tryck för att fortsätta",
  board: "Sudokubräde",
  cellLabel: "Rad {row}, kolumn {col}",
  eraseNotes: "Radera",
  notes: "Anteckningar",
  hint: "Ledtråd",  
  hintAdOffer: "Se en annons för att få en ledtråd",
  hintAdAccept: "Se annons",
  hintAdNotEarned: "Ingen ledtråd gavs. Annonsen slutfördes utan belöning.",
  hintAdUnavailable: "Ingen annons är tillgänglig just nu. Ingen ledtråd har förbrukats.",
  hintAdWaiting: "Annonsen väntar fortfarande. Ingen ledtråd har förbrukats.",
  hintWhyNaked: "Bara {digit} får plats i den här rutan",
  hintWhyHidden: "{digit} får bara plats här i området",
  hintWhyWrong: "Den här siffran är fel – rätt är {digit}",
  hintWhyFewest: "Rätt siffra här är {digit}",  
  solvedTitle: "Löst!",
  gameOverTitle: "Spelet är slut",
  gameOverBody: "Du gjorde {n} fel. Försök igen!",
  endGame: "Avsluta spel",
  endGameBody: "Spelet raderas och räknas inte i statistiken.",
  // Vänner
  friends: "Vänner",
  friendsTitle: "Vänner",
  friendsSubtitle: "Jämför spelade Sudoku och bästa tid per nivå",
  friendsMyCode: "Din vänkod",
  friendsCopy: "Kopiera",
  friendsCopied: "Koden är kopierad",
  friendsShareHint: "Ge koden till en vän så kan ni se varandras statistik",
  friendsAddTitle: "Lägg till vän",
  friendsCodePlaceholder: "Vänkod",
  friendsAdd: "Lägg till",
  friendsAdded: "Vännen är tillagd",
  friendsListTitle: "Dina vänner",
  friendsEmpty: "Inga vänner än. Lägg till en med kod ovan.",
  friendsOffline: "Kunde inte hämta vänner. Kontrollera anslutningen.",
  friendsRemove: "Ta bort vän",
  errFriendNotFound: "Ingen spelare har den koden",
  errFriendSelf: "Det är din egen kod",
  errFriendLimit: "Max 50 vänner",
  errFriendRateLimited: "För många försök. Vänta en stund.",
};

export type TranslationKey = keyof typeof sv;
