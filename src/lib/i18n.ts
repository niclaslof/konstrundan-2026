"use client";

import { useCallback, useSyncExternalStore } from "react";

export type Lang = "sv" | "en";

/**
 * Alla texter i gränssnittet, på svenska och engelska. Konstnärernas egna uppgifter
 * (namn, adress, ort) översätts inte.
 *
 * Lägg till en text: skriv den i `sv` och samma nyckel i `en`. TypeScript säger till om en saknas.
 */
const sv = {
  // Sidhuvud
  dates: "26 mars–4 april",
  about: "Om Konstrundan",
  toOrgSite: "Till oskg.se",
  switchLanguage: "Switch to English",
  otherLanguage: "EN",

  // Sök och filter
  searchPlaceholder: "Sök namn eller ort",
  searchLabel: "Sök konstnär eller ort",
  clearSearch: "Rensa sökningen",
  favorites: (n: number) => `Favoriter (${n})`,
  accessible: "Tillgängligt",
  bus: "Tar emot bussar",
  hideVisited: (n: number) => `Dölj besökta (${n})`,
  technique: "Teknik",
  allTechniques: "Alla tekniker",
  suggestions: "Förslag",
  noSuggestion: "Ingen konstnär eller ort matchar.",
  moreInList: (n: number) => `${n} till finns i listan.`,

  // Kartan
  loadingMap: "Hämtar kartan…",
  mapOffline: "Ingen uppkoppling",
  mapOfflineBody: "Kartan kan inte hämtas just nu. Listan och konstnärernas uppgifter fungerar ändå.",
  offlineBanner: "Ingen uppkoppling. Listan fungerar, men kartbilden kan saknas.",
  openList: "Öppna listan",
  myLocation: "Visa var jag är",
  satellite: "Satellit",
  roadmap: "Karta",
  cluster: (n: number) => `${n} konstnärer`,
  roundShown: "Rundan visas",
  hide: "Dölj",
  list: "Lista",
  listCount: (n: number) => `Lista (${n})`,
  myRound: (n: number) => `Min runda (${n})`,

  // Listan
  places: (n: number) => `${n} platser`,
  placesOf: (n: number, total: number) => `${n} av ${total}`,
  viewAs: "Visa som",
  pictures: "Bilder",
  closeList: "Stäng listan",
  noMatch: "Ingen konstnär matchar. Prova ett annat namn eller en annan ort.",
  sortBy: "Sortera efter",
  sortNumber: "Nummer",
  sortNearest: "Närmast mig",
  gettingPosition: "Hämtar din position…",
  positionDenied: "Platsen kunde inte hämtas. Tillåt platsåtkomst för sidan och försök igen.",
  addFavorite: (name: string) => `Spara ${name} som favorit`,
  removeFavorite: (name: string) => `Ta bort ${name} från favoriter`,
  workBy: (name: string) => `Verk av ${name}`,

  // Konstnären
  close: "Stäng",
  number: "Nummer",
  nr: (id: number, location: string) => `Nr ${id}, ${location}`,
  hallIntro:
    "Samlingsutställning med ett verk av varje deltagande konstnär. Börja gärna här och åk sedan vidare ut till ateljéerna.",
  groupExhibition: "Samlingsutställning",
  address: "Adress",
  approx: "Nålen visar byn, följ skyltningen sista biten.",
  phone: "Telefon",
  email: "E-post",
  web: "Webb",
  moreAtOskg: (firstName: string) => `Mer om ${firstName} på oskg.se`,
  directions: "Vägbeskrivning",
  save: "Spara",
  saved: "Sparad",
  share: "Dela",
  linkCopied: "Länken är kopierad",
  markVisited: "Markera som besökt",
  visited: "Besökt",
  nearby: "I närheten",
  samePlace: "Samma plats",
  byCar: "Körtid och körsträcka med bil, enligt Google Maps.",
  crowFromYou: "Avstånden är fågelvägen från där du är.",
  showFullScreen: (name: string) => `Visa verket av ${name} i helskärm`,
  closeImage: "Stäng bilden",
  showOnMap: "Visa på kartan",

  // Min runda
  planRound: "Planera din runda",
  favoriteCount: (n: number) => `${n} ${n === 1 ? "favorit" : "favoriter"}`,
  startsHere: "Rutten börjar där du är",
  remove: "Ta bort",
  startWhereIAm: "Börja där jag är",
  stops: "Stopp",
  driveDistance: "Körsträcka",
  driveTime: "Körtid",
  approximately: "ca",
  routeNote: "Körtid och körsträcka med bil enligt Google Maps, utan hänsyn till trafik.",
  printRound: "Skriv ut rundan",
  printTitle: "Min runda",
  printStop: "Stopp",
  printFromPrevious: "Från föregående",
  total: "Totalt",
  sortShortest: "Sortera i kortaste ordning",
  showRoundOnMap: "Visa rundan på kartan",
  shareRound: "Dela rundan",
  shareRoundTitle: "Min runda på Konstrundan 2027",
  openInGoogleMaps: "Öppna rutten i Google Maps",
  tenStops: "Google Maps tar tio stopp åt gången, så länken innehåller de tio första.",

  // Delad runda
  sharedRound: "En runda har delats med dig",
  sharedRoundBody: (n: number) =>
    `Den innehåller ${n} ${n === 1 ? "konstnär" : "konstnärer"}. Vill du lägga till dem bland dina favoriter?`,
  addToFavorites: "Lägg till i mina favoriter",
  noThanks: "Nej tack",

  // Om Konstrundan
  edition: (dates: string, n: number) => `${dates}, den ${n}:e Konstrundan`,
  aboutBody: (n: number) =>
    `${n} konstnärer i östra Skåne öppnar sina ateljéer och utställningslokaler. På Tjörnedala konsthall i Baskemölla visas en samlingsutställning med ett verk av varje deltagande konstnär.`,
  howTo: "Så använder du kartan",
  howBall: "Varje boll är en konstnär. Numret är samma som på den tryckta Konstkartan.",
  howFavorites: "Spara dina favoriter och låt kartan lägga dem i en rutt.",
  howVisited: "Bocka av de ateljéer du har besökt, så ser du vad som är kvar.",
  darkMode: "Mörkt läge",
  installTitle: "Ha kartan som en app",
  installButton: "Lägg till på hemskärmen",
  installIos: "Tryck på Dela-knappen i Safari och välj Lägg till på hemskärmen.",
  installOther: "Öppna webbläsarens meny och välj Lägg till på startskärmen eller Installera.",
  organiser: "Arrangör",
  moreAboutKonstrundan: "Mer om Konstrundan på oskg.se",
  mainSponsor: "Huvudsponsor",
  footer: (title: string, dates: string, org: string) => `${title}, ${dates}. ${org}.`,
};

type Strings = typeof sv;

const en: Strings = {
  dates: "26 March–4 April",
  about: "About Konstrundan",
  toOrgSite: "Go to oskg.se",
  switchLanguage: "Byt till svenska",
  otherLanguage: "SV",

  searchPlaceholder: "Search name or place",
  searchLabel: "Search artist or place",
  clearSearch: "Clear search",
  favorites: (n) => `Favourites (${n})`,
  accessible: "Accessible",
  bus: "Coaches welcome",
  hideVisited: (n) => `Hide visited (${n})`,
  technique: "Technique",
  allTechniques: "All techniques",
  suggestions: "Suggestions",
  noSuggestion: "No artist or place matches.",
  moreInList: (n) => `${n} more in the list.`,

  loadingMap: "Loading the map…",
  mapOffline: "No connection",
  mapOfflineBody: "The map can't load right now. The list and the artists' details still work.",
  offlineBanner: "No connection. The list works, but the map image may be missing.",
  openList: "Open the list",
  myLocation: "Show my location",
  satellite: "Satellite",
  roadmap: "Map",
  cluster: (n) => `${n} artists`,
  roundShown: "Round shown",
  hide: "Hide",
  list: "List",
  listCount: (n) => `List (${n})`,
  myRound: (n) => `My round (${n})`,

  places: (n) => `${n} places`,
  placesOf: (n, total) => `${n} of ${total}`,
  viewAs: "View as",
  pictures: "Pictures",
  closeList: "Close the list",
  noMatch: "No artist matches. Try another name or place.",
  sortBy: "Sort by",
  sortNumber: "Number",
  sortNearest: "Nearest me",
  gettingPosition: "Getting your location…",
  positionDenied: "Couldn't get your location. Allow location access for this site and try again.",
  addFavorite: (name) => `Save ${name} as a favourite`,
  removeFavorite: (name) => `Remove ${name} from favourites`,
  workBy: (name) => `Work by ${name}`,

  close: "Close",
  number: "Number",
  nr: (id, location) => `No. ${id}, ${location}`,
  hallIntro:
    "A group exhibition with one work by each participating artist. A good place to start before heading out to the studios.",
  groupExhibition: "Group exhibition",
  address: "Address",
  approx: "The pin shows the village. Follow the signs for the last stretch.",
  phone: "Phone",
  email: "Email",
  web: "Website",
  moreAtOskg: (firstName) => `More about ${firstName} at oskg.se (in Swedish)`,
  directions: "Directions",
  save: "Save",
  saved: "Saved",
  share: "Share",
  linkCopied: "Link copied",
  markVisited: "Mark as visited",
  visited: "Visited",
  nearby: "Nearby",
  samePlace: "Same place",
  byCar: "Driving time and distance by car, from Google Maps.",
  crowFromYou: "Distances are as the crow flies from where you are.",
  showFullScreen: (name) => `Show the work by ${name} full screen`,
  closeImage: "Close the image",
  showOnMap: "Show on the map",

  planRound: "Plan your round",
  favoriteCount: (n) => `${n} ${n === 1 ? "favourite" : "favourites"}`,
  startsHere: "The route starts where you are",
  remove: "Remove",
  startWhereIAm: "Start where I am",
  stops: "Stops",
  driveDistance: "Driving distance",
  driveTime: "Driving time",
  approximately: "approx.",
  routeNote: "Driving time and distance by car from Google Maps, without traffic.",
  printRound: "Print the round",
  printTitle: "My round",
  printStop: "Stop",
  printFromPrevious: "From previous",
  total: "Total",
  sortShortest: "Sort into the shortest order",
  showRoundOnMap: "Show the round on the map",
  shareRound: "Share the round",
  shareRoundTitle: "My round at Konstrundan 2027",
  openInGoogleMaps: "Open the route in Google Maps",
  tenStops: "Google Maps takes ten stops at a time, so the link holds the first ten.",

  sharedRound: "A round has been shared with you",
  sharedRoundBody: (n) =>
    `It holds ${n} ${n === 1 ? "artist" : "artists"}. Do you want to add them to your favourites?`,
  addToFavorites: "Add to my favourites",
  noThanks: "No thanks",

  edition: (dates, n) => `${dates}, the ${n}th Konstrundan`,
  aboutBody: (n) =>
    `${n} artists in eastern Skåne open their studios and exhibition spaces. Tjörnedala konsthall in Baskemölla shows a group exhibition with one work by each participating artist.`,
  howTo: "How to use the map",
  howBall: "Each ball is an artist. The number is the same as on the printed art map, Konstkartan.",
  howFavorites: "Save your favourites and let the map put them in a route.",
  howVisited: "Tick off the studios you have visited to see what is left.",
  darkMode: "Dark mode",
  installTitle: "Keep the map as an app",
  installButton: "Add to home screen",
  installIos: "Tap the Share button in Safari and choose Add to Home Screen.",
  installOther: "Open the browser menu and choose Add to Home screen or Install.",
  organiser: "Organiser",
  moreAboutKonstrundan: "More about Konstrundan at oskg.se (in Swedish)",
  mainSponsor: "Main sponsor",
  footer: (title, dates, org) => `${title}, ${dates}. ${org}.`,
};

const STRINGS: Record<Lang, Strings> = { sv, en };

const KEY = "konstrundan-sprak";
const listeners = new Set<() => void>();

/** Svenska är förvalt. Engelska väljs med knappen i sidhuvudet och kommer ihåg till nästa besök. */
let chosen: Lang | null = null;

function read(): Lang {
  if (chosen) return chosen;
  try {
    return localStorage.getItem(KEY) === "en" ? "en" : "sv";
  } catch {
    return "sv";
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useLang() {
  const lang = useSyncExternalStore<Lang>(subscribe, read, () => "sv");

  const toggle = useCallback(() => {
    const next: Lang = read() === "sv" ? "en" : "sv";
    chosen = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Utan lagring gäller valet bara tills sidan stängs.
    }
    document.documentElement.lang = next;
    listeners.forEach((l) => l());
  }, []);

  return { lang, t: STRINGS[lang], toggle };
}

/** Texterna för det valda språket. */
export function useT() {
  return useLang().t;
}
