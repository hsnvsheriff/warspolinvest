"use client";

export default function GlobalError({reset}) {
  const pl = typeof window !== "undefined" && location.pathname.startsWith("/pl");
  return <html lang={pl?"pl":"en"}><body>
    <h1>WarsPolInvest</h1>
    <p>{pl?"Nie udało się wczytać strony.":"The page could not load."}</p>
    <button onClick={reset}>{pl?"Spróbuj ponownie":"Try again"}</button>
  </body></html>;
}
