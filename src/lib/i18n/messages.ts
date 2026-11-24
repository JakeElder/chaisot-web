import countryLocalesJson from "./country-locales.json" with { type: "json" };
import am from "./messages/am.json";
import ar from "./messages/ar.json";
import arBH from "./messages/ar-BH.json";
import arEG from "./messages/ar-EG.json";
import arMA from "./messages/ar-MA.json";
import az from "./messages/az.json";
import be from "./messages/be.json";
import bg from "./messages/bg.json";
import bi from "./messages/bi.json";
import bn from "./messages/bn.json";
import bs from "./messages/bs.json";
import ca from "./messages/ca.json";
import cs from "./messages/cs.json";
import da from "./messages/da.json";
import de from "./messages/de.json";
import deAT from "./messages/de-AT.json";
import deCH from "./messages/de-CH.json";
import deLI from "./messages/de-LI.json";
import el from "./messages/el.json";
import elCY from "./messages/el-CY.json";
import en from "./messages/en.json";
import es from "./messages/es.json";
import esAR from "./messages/es-AR.json";
import esEC from "./messages/es-EC.json";
import esMX from "./messages/es-MX.json";
import et from "./messages/et.json";
import fa from "./messages/fa.json";
import fi from "./messages/fi.json";
import fil from "./messages/fil.json";
import fr from "./messages/fr.json";
import frBF from "./messages/fr-BF.json";
import frML from "./messages/fr-ML.json";
import frSN from "./messages/fr-SN.json";
import he from "./messages/he.json";
import hi from "./messages/hi.json";
import hr from "./messages/hr.json";
import ht from "./messages/ht.json";
import hu from "./messages/hu.json";
import hy from "./messages/hy.json";
import id from "./messages/id.json";
import is from "./messages/is.json";
import it from "./messages/it.json";
import itSM from "./messages/it-SM.json";
import ja from "./messages/ja.json";
import ka from "./messages/ka.json";
import kk from "./messages/kk.json";
import km from "./messages/km.json";
import ko from "./messages/ko.json";
import koKP from "./messages/ko-KP.json";
import ky from "./messages/ky.json";
import lb from "./messages/lb.json";
import lo from "./messages/lo.json";
import lt from "./messages/lt.json";
import lv from "./messages/lv.json";
import mars from "./messages/mars.json";
import mg from "./messages/mg.json";
import mk from "./messages/mk.json";
import mn from "./messages/mn.json";
import ms from "./messages/ms.json";
import msBN from "./messages/ms-BN.json";
import mt from "./messages/mt.json";
import my from "./messages/my.json";
import ne from "./messages/ne.json";
import nl from "./messages/nl.json";
import nlBE from "./messages/nl-BE.json";
import nlSR from "./messages/nl-SR.json";
import no from "./messages/no.json";
import pl from "./messages/pl.json";
import ps from "./messages/ps.json";
import pt from "./messages/pt.json";
import ptGW from "./messages/pt-GW.json";
import ptPT from "./messages/pt-PT.json";
import ptST from "./messages/pt-ST.json";
import ro from "./messages/ro.json";
import ru from "./messages/ru.json";
import si from "./messages/si.json";
import sk from "./messages/sk.json";
import sl from "./messages/sl.json";
import sm from "./messages/sm.json";
import so from "./messages/so.json";
import sq from "./messages/sq.json";
import sqXK from "./messages/sq-XK.json";
import sr from "./messages/sr.json";
import srME from "./messages/sr-ME.json";
import ss from "./messages/ss.json";
import st from "./messages/st.json";
import sv from "./messages/sv.json";
import sw from "./messages/sw.json";
import swKE from "./messages/sw-KE.json";
import tg from "./messages/tg.json";
import th from "./messages/th.json";
import ti from "./messages/ti.json";
import tk from "./messages/tk.json";
import to from "./messages/to.json";
import tpi from "./messages/tpi.json";
import tr from "./messages/tr.json";
import tvl from "./messages/tvl.json";
import uk from "./messages/uk.json";
import ur from "./messages/ur.json";
import uz from "./messages/uz.json";
import vi from "./messages/vi.json";
import zh from "./messages/zh.json";

export const locales = [
  "am",
  "ar",
  "ar-BH",
  "ar-EG",
  "ar-MA",
  "az",
  "be",
  "bg",
  "bi",
  "bn",
  "bs",
  "ca",
  "cs",
  "da",
  "de",
  "de-AT",
  "de-CH",
  "de-LI",
  "el",
  "el-CY",
  "en",
  "es",
  "es-AR",
  "es-EC",
  "es-MX",
  "et",
  "fa",
  "fi",
  "fil",
  "fr",
  "fr-BF",
  "fr-ML",
  "fr-SN",
  "he",
  "hi",
  "hr",
  "ht",
  "hu",
  "hy",
  "id",
  "is",
  "it",
  "it-SM",
  "ja",
  "ka",
  "kk",
  "km",
  "ko",
  "ko-KP",
  "ky",
  "lb",
  "lo",
  "lt",
  "lv",
  "mars",
  "mg",
  "mk",
  "mn",
  "ms",
  "ms-BN",
  "mt",
  "my",
  "ne",
  "nl",
  "nl-BE",
  "nl-SR",
  "no",
  "pl",
  "ps",
  "pt",
  "pt-GW",
  "pt-PT",
  "pt-ST",
  "ro",
  "ru",
  "si",
  "sk",
  "sl",
  "sm",
  "so",
  "sq",
  "sq-XK",
  "sr",
  "sr-ME",
  "ss",
  "st",
  "sv",
  "sw",
  "sw-KE",
  "tg",
  "th",
  "ti",
  "tk",
  "to",
  "tr",
  "tpi",
  "tvl",
  "uk",
  "ur",
  "uz",
  "vi",
  "zh",
] as const;
export type Locale = (typeof locales)[number];
export type Messages = typeof en;

export const defaultLocale: Locale = "en";
export const messages = {
  am,
  ar,
  "ar-BH": arBH,
  "ar-EG": arEG,
  "ar-MA": arMA,
  az,
  be,
  bg,
  bi,
  bn,
  bs,
  ca,
  cs,
  da,
  de,
  "de-AT": deAT,
  "de-CH": deCH,
  "de-LI": deLI,
  el,
  "el-CY": elCY,
  en,
  es,
  "es-AR": esAR,
  "es-EC": esEC,
  "es-MX": esMX,
  et,
  fa,
  fi,
  fil,
  fr,
  "fr-BF": frBF,
  "fr-ML": frML,
  "fr-SN": frSN,
  he,
  hi,
  hr,
  ht,
  hu,
  hy,
  id,
  is,
  it,
  "it-SM": itSM,
  ja,
  ka,
  kk,
  km,
  ko,
  "ko-KP": koKP,
  ky,
  lb,
  lo,
  lt,
  lv,
  mars,
  mg,
  mk,
  mn,
  ms,
  "ms-BN": msBN,
  mt,
  my,
  ne,
  nl,
  "nl-BE": nlBE,
  "nl-SR": nlSR,
  no,
  pl,
  ps,
  pt,
  "pt-GW": ptGW,
  "pt-PT": ptPT,
  "pt-ST": ptST,
  ro,
  ru,
  si,
  sk,
  sl,
  sm,
  so,
  sq,
  "sq-XK": sqXK,
  sr,
  "sr-ME": srME,
  ss,
  st,
  sv,
  sw,
  "sw-KE": swKE,
  tg,
  th,
  ti,
  tk,
  to,
  tr,
  tpi,
  tvl,
  uk,
  ur,
  uz,
  vi,
  zh,
} satisfies Record<Locale, Messages>;

// ISO 3166 country (or mars) -> locale tag; derived from the catalogs.
export const countryLocales = countryLocalesJson as Record<string, Locale>;
