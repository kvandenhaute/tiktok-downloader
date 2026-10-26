# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run build       # eenmalige build naar dist/
npm run dev         # watch-mode build (herbouwt bij bestandswijzigingen)
npm run lint        # ESLint over src/
npm run evergreen   # interactieve dependency-upgrade (max 3 dagen oud)
```

## Architectuur

Chrome-extensie (Manifest V3) gebouwd met Vite + `@crxjs/vite-plugin`, met dezelfde opzet als `../instagram-downloader`. De plugin verwerkt `manifest.json` en bundelt de entry points naar `dist/`.

Er is geen background/service worker: alles gebeurt in de content script (zie "Download" hieronder).

### Bestanden en rollen

| Pad | Doel |
|---|---|
| `src/content.ts` | Entry: scant de DOM (met `MutationObserver`) op TikTok-spelers en voegt knoppen toe |
| `src/content/video.ts` | Downloadknop per speler; leest het video-id bij een klik |
| `src/content/item.ts` | Haalt de itemdata op en kiest de beste video-URL |
| `src/content/download.ts` | Bestandsnaam + download via blob |
| `src/content.css` | Stijlen voor de downloadknop — automatisch geïnjecteerd via manifest |
| `src/lib/` | Types (`lib/tiktok/types.ts`), logger, constanten |

### Spelers en video-id

Elke TikTok-speler (For You-feed, videopagina, modal) zit in een element met id `xgwrapper-<index>-<videoId>`. De knop komt in de eerste voorouder met `position: relative` (`findFirstRelativeAncestor`), linksboven onder de mute-knop (rechtsboven zit het "meer"-menu). TikTok hergebruikt spelers tijdens het scrollen, dus het id wordt pas bij de klik gelezen. Fotoposts hebben geen speler en dus geen knop.

### Itemdata ophalen

TikToks item-API vereist ondertekende query-parameters. In plaats daarvan haalt `fetchItem()` de HTML van `/@_/video/<id>` op (elke gebruikersnaam werkt) en leest `__DEFAULT_SCOPE__['webapp.video-detail'].itemInfo.itemStruct` uit het `<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__">`. Daarin staan `author.uniqueId`, `createTime` en `video.bitrateInfo`.

`findBestVideoUrl()` kiest uit `bitrateInfo` de hoogste resolutie (dan bitrate) en neemt `PlayAddr.UrlList[0]`; de hoogste kwaliteit is vaak H.265 (`h265_hvc1`). `downloadAddr` wordt niet gebruikt.

### Download

De CDN-URL's (`v16/v19-webapp-prime.tiktok.com`) geven 403 zonder de tiktok.com-cookies. Daarom haalt de content script de video zelf op met `credentials: 'include'` en slaat hem op via een blob-URL en `<a download>`. Daardoor zijn er geen `downloads`-permissie en background nodig.

### Bestandsnaamgeving

`tiktok__<username>__<datetime>.mp4` — `<datetime>` komt uit `createTime` (Unix-seconden, uploadtijd), geformatteerd als `YYYYMMDD_HHMMSS` in UTC.

## Codestijl

- Weinig commentaar; als het er staat, in het Engels en afgebroken rond 80 tekens
- Foutmeldingen en logregels in het Engels, met prefix `[tt-dl]`
- Secties in een bestand worden gescheiden met kopregels als `// DOWNLOAD \\\\…` tot 123 tekens

## ESLint

Geconfigureerd in `eslint.config.js` met `typescript-eslint` (type-aware) en `@stylistic/eslint-plugin`. Stijlregels: tabs, puntkomma's, `1tbs` brace style.

## Testen

Na een rebuild de extensie herladen in `chrome://extensions` **en** de TikTok-tabs hard verversen. Veel snelle requests naar TikTok kunnen een verificatie-captcha opleveren.
