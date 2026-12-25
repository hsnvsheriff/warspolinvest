const pages = {
  "": ["Warsaw construction company", "Generalny wykonawca w Warszawie"],
  "/projects": ["Projects", "Realizacje"],
  "/build": ["Build in 3D", "Budowa w 3D"],
  "/about": ["About us", "O firmie"],
  "/contact": ["Contact", "Kontakt"],
  "/costestimator": ["Project cost estimator", "Kalkulator kosztów prac"],
};

export function pageMetadata(path) {
  return async ({ params }) => {
    const { lang } = await params;
    const site = process.env.SITE_URL || "https://warspolinvest.pl";
    const url = code => new URL("/" + code + path, site).href;
    return {
      title: pages[path][lang === "pl" ? 1 : 0] + " | WarsPolInvest",
      description: lang === "pl"
        ? "WarsPolInvest realizuje inwestycje mieszkaniowe, komercyjne i infrastrukturę wodną w Warszawie i całej Polsce."
        : "WarsPolInvest builds homes, commercial buildings and water infrastructure in Warsaw and across Poland.",
      alternates: { canonical: url(lang), languages: { pl: url("pl"), en: url("en"), "x-default": new URL(path || "/", site).href } },
    };
  };
}
