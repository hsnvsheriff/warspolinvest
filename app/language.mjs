// The visitor's own choice comes first, then the browser language. Everyone else gets Polish.
export function chooseLanguage(saved, accept = "") {
  if (saved === "pl" || saved === "en") return saved;
  const preferences = accept.toLowerCase().split(",").map(entry => {
    const [tag, ...params] = entry.trim().split(";");
    const weight = params.find(p => /^\s*q\s*=/.test(p));
    return { lang: tag.trim().split("-")[0], q: weight ? Number(weight.split("=")[1]) : 1 };
  }).filter(({q}) => q >= 0 && q <= 1).sort((a,b) => b.q - a.q);
  const supported = preferences.find(({lang,q}) => q > 0 && (lang === "pl" || lang === "en"));
  if (supported) return supported.lang;
  return preferences.some(({lang,q}) => lang === "pl" && q === 0) ? "en" : "pl";
}
