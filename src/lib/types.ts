export interface Artist {
  /** Konstnärens nummer på Konstkartan. */
  id: number;
  name: string;
  /** Adressen som ÖSKG angett den, visas ordagrant. */
  address: string;
  /** Ort, används i listan och i sökningen. */
  location: string;
  phone: string;
  email?: string;
  website?: string;
  instagram?: string;
  lat: number;
  lng: number;
  /** Nålen står på byn, inte på huset. */
  approx?: boolean;
  isHall?: boolean;
  /** Tillgänglighet (rullstolssymbolen på Konstkartan). */
  accessible?: boolean;
  /** Kan ta emot bussar. */
  bus?: boolean;
  technique?: string;
  image?: {
    /** Mått på public/images/artists/<id>.webp. */
    w: number;
    h: number;
    /** Verkets medelfärg, tonar väggen bakom bilden. */
    tint: string;
    /** Pytteliten version av bilden som visas medan den riktiga laddas. */
    blur: string;
    /** Originalet är lågupplöst. */
    small?: boolean;
  };
  /** Konstnärens medlemssida på oskg.se. */
  oskgUrl?: string;
}
