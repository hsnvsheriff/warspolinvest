export function chooseLanguage(saved, accept = "", country = "") {
  if (saved === "pl" || saved === "en") return saved;
  const preferences = accept.toLowerCase().split(",").map(entry => {
    const [tag, ...params] = entry.trim().split(";");
    const weight = params.find(p => /^\s*q\s*=/.test(p));
    return { lang: tag.trim().split("-")[0], q: weight ? Number(weight.split("=")[1]) : 1 };
  }).filter(({q}) => q >= 0 && q <= 1).sort((a,b) => b.q - a.q);
  const supported = preferences.find(({lang,q}) => q > 0 && (lang === "pl" || lang === "en"));
  if (supported) return supported.lang;
  const fallback = country.toUpperCase() === "PL" ? "pl" : "en";
  return preferences.some(({lang,q}) => lang === fallback && q === 0)
    ? (fallback === "pl" ? "en" : "pl") : fallback;
}
