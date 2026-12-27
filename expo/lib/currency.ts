export type Currency = { code: string; name: string; /** Roughly how many units buy what one US dollar buys, for the example entries. */ scale: number };

export const currencies: Currency[] = [
  { code: "USD", name: "US dollar", scale: 1 },
  { code: "EUR", name: "Euro", scale: 1 },
  { code: "GBP", name: "British pound", scale: 1 },
  { code: "KES", name: "Kenyan shilling", scale: 100 },
  { code: "UGX", name: "Ugandan shilling", scale: 3500 },
  { code: "TZS", name: "Tanzanian shilling", scale: 2500 },
  { code: "NGN", name: "Nigerian naira", scale: 1500 },
  { code: "GHS", name: "Ghanaian cedi", scale: 15 },
  { code: "ZAR", name: "South African rand", scale: 18 },
  { code: "RWF", name: "Rwandan franc", scale: 1400 },
  { code: "ETB", name: "Ethiopian birr", scale: 120 },
  { code: "CAD", name: "Canadian dollar", scale: 1 },
  { code: "AUD", name: "Australian dollar", scale: 1.5 },
  { code: "NZD", name: "New Zealand dollar", scale: 1.5 },
  { code: "INR", name: "Indian rupee", scale: 80 },
  { code: "PKR", name: "Pakistani rupee", scale: 280 },
  { code: "BDT", name: "Bangladeshi taka", scale: 120 },
  { code: "PHP", name: "Philippine peso", scale: 55 },
  { code: "IDR", name: "Indonesian rupiah", scale: 16000 },
  { code: "JPY", name: "Japanese yen", scale: 150 },
  { code: "CNY", name: "Chinese yuan", scale: 7 },
  { code: "SGD", name: "Singapore dollar", scale: 1.3 },
  { code: "AED", name: "UAE dirham", scale: 3.5 },
  { code: "SAR", name: "Saudi riyal", scale: 3.5 },
  { code: "EGP", name: "Egyptian pound", scale: 50 },
  { code: "TRY", name: "Turkish lira", scale: 35 },
  { code: "CHF", name: "Swiss franc", scale: 1 },
  { code: "SEK", name: "Swedish krona", scale: 10 },
  { code: "NOK", name: "Norwegian krone", scale: 10 },
  { code: "DKK", name: "Danish krone", scale: 7 },
  { code: "PLN", name: "Polish zloty", scale: 4 },
  { code: "BRL", name: "Brazilian real", scale: 5 },
  { code: "MXN", name: "Mexican peso", scale: 18 },
];

const byRegion: Record<string, string> = {
  US: "USD", GB: "GBP", KE: "KES", UG: "UGX", TZ: "TZS", NG: "NGN", GH: "GHS", ZA: "ZAR", RW: "RWF", ET: "ETB",
  CA: "CAD", AU: "AUD", NZ: "NZD", IN: "INR", PK: "PKR", BD: "BDT", PH: "PHP", ID: "IDR", JP: "JPY", CN: "CNY",
  SG: "SGD", AE: "AED", SA: "SAR", EG: "EGP", TR: "TRY", CH: "CHF", SE: "SEK", NO: "NOK", DK: "DKK", PL: "PLN",
  BR: "BRL", MX: "MXN", DE: "EUR", FR: "EUR", ES: "EUR", IT: "EUR", NL: "EUR", IE: "EUR", PT: "EUR", BE: "EUR",
  AT: "EUR", FI: "EUR", GR: "EUR",
};

/** The currency of the phone's region, or US dollars when the region is unknown. */
export function regionCurrency(): string {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale;
    const region = /[-_]([A-Z]{2})\b/.exec(locale)?.[1];
    return (region && byRegion[region]) || "USD";
  } catch {
    return "USD";
  }
}

export function currencyOf(code: string): Currency {
  return currencies.find((c) => c.code === code) ?? { code, name: code, scale: 1 };
}
