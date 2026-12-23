import path from "node:path";
import { Font } from "@react-pdf/renderer";

const FILES: Record<string, [string, string?]> = {
  Stix: ["STIXTwoText-Regular", "STIXTwoText-Bold"],
  B612: ["B612-Regular", "B612-Bold"],
  Overpass: ["Overpass-Regular", "Overpass-Bold"],
  OverpassBlack: ["Overpass-Black"],
  Besley: ["Besley-Regular", "Besley-Bold"],
  BesleyBlack: ["Besley-Black"],
  Literata: ["Literata-Regular", "Literata-Bold"],
  Bowlby: ["BowlbyOne-Regular"],
  Spline: ["SplineSans-Regular", "SplineSans-Bold"],
  SplineMono: ["SplineSansMono-Regular", "SplineSansMono-Bold"],
  Newsreader: ["Newsreader-Regular", "Newsreader-Bold"],
  RuhlBlack: ["FrankRuhlLibre-Black"],
  Archivo: ["Archivo-Regular", "Archivo-Bold"],
  ArchivoBlack: ["ArchivoBlack-Regular"],
  Rubik: ["Rubik-Regular", "Rubik-Bold"],
  Schibsted: ["SchibstedGrotesk-Regular", "SchibstedGrotesk-Bold"],
  SchibstedBlack: ["SchibstedGrotesk-Black"],
  Caslon: ["LibreCaslonText-Regular", "LibreCaslonText-Bold"],
  Hind: ["Hind-Regular", "Hind-Bold"],
  Saira: ["Saira-Regular", "Saira-Bold"],
  SairaBlack: ["Saira-Black"],
  Barlow: ["Barlow-Regular", "Barlow-Bold"],
  BarlowCondensed: ["BarlowCondensed-Bold"],
  Bricolage: ["BricolageGrotesque-Regular", "BricolageGrotesque-Bold"],
  SourceSerif: ["SourceSerif4-Regular", "SourceSerif4-Bold"],
  RedHat: ["RedHatText-Regular", "RedHatText-Bold"],
  RedHatBlack: ["RedHatDisplay-Black"],
  Instrument: ["InstrumentSans-Regular", "InstrumentSans-Bold"],
  Atkinson: ["AtkinsonHyperlegible-Regular", "AtkinsonHyperlegible-Bold"],
  Jost: ["Jost-Regular", "Jost-Bold"],
  PublicSans: ["PublicSans-Regular", "PublicSans-Bold"],
  Figtree: ["Figtree-Regular", "Figtree-Bold"],
  Crimson: ["CrimsonPro-Regular", "CrimsonPro-Bold"],
  Zilla: ["ZillaSlab-Regular", "ZillaSlab-Bold"],
  Outfit: ["Outfit-Regular", "Outfit-Bold"],
  Spectral: ["Spectral-Regular", "Spectral-Bold"],
  Franklin: ["LibreFranklin-Regular", "LibreFranklin-Bold"],
  Nunito: ["Nunito-Regular", "Nunito-Bold"],
  Bitter: ["Bitter-Regular", "Bitter-Bold"],
  Plex: ["IBMPlexSans-Regular", "IBMPlexSans-Bold"],
  WorkSans: ["WorkSans-Regular", "WorkSans-Bold"],
  Alegreya: ["AlegreyaSans-Regular", "AlegreyaSans-Bold"],
  ArchivoNarrow: ["ArchivoNarrow-Bold"],
  Lexend: ["Lexend-Regular", "Lexend-Bold"],
};

export type DesignFont = keyof typeof FILES;

export function designFontPath(file: string) {
  return path.join(process.cwd(), "assets", "fonts", "designs", `${file}.ttf`);
}

let registered = false;

export function registerDesignFonts() {
  if (registered) return;
  for (const [family, [regular, bold]] of Object.entries(FILES)) {
    Font.register({
      family,
      fonts: [
        { src: designFontPath(regular), fontWeight: "normal" },
        { src: designFontPath(bold ?? regular), fontWeight: "bold" },
      ],
    });
  }
  registered = true;
}
