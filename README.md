# Asta · Hundetræning i den første tid med en hvalp

[Prøv i browseren](https://madspeterthorsen.github.io/asta/) · [Hent på iPhone med TestFlight](https://testflight.apple.com/join/EqCbJkck)

Brug testprofilen Luna. Åbn **Gå pænt i snor**, prøv trinnene, og gem en vurdering. Prøv derefter **Ro på tæppet**. På iPhone kan du også spørge Asta om det sidste forsøg. Webdemoen er en lokal prøve uden den eksterne AI-tjeneste. Brug fiktive oplysninger.

## Kør webdemoen lokalt

Brug Node.js 22 eller nyere og npm.

```sh
npm ci
EXPO_PUBLIC_ASTA_BETA=1 npm run web
```

## Find rundt i koden

- `src/features/astal` indeholder øvelserne, videoafspilleren og træningshistorikken.
- `src/features/account` håndterer oprettelse og profil.
- `src/features/chat`, `src/features/kb` og `server` samler spørgsmål, træningsdata og opslag i vidensbanken.
- `supabase` indeholder databasen og funktionerne på serveren.
- `assets/training` indeholder øvelsernes klip og lyd.

Kør `npm run check` for at kontrollere TypeScript og køre testene. Webdemoen kan køres uden kontonøgler. Til din egen backend skal du konfigurere et særskilt Supabase-projekt og sætte de offentlige klientværdier efter `.env.example`. Hemmelige nøgler hører kun til på serveren.

Mads-Peter Marslev Thorsen · MPEDIA · Multimediedesign, EK
