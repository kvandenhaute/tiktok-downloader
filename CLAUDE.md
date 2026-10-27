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
| `src/content/video.ts` | Downloadknop per videospeler; leest het video-id bij een klik |
| `src/content/photo.ts` | Downloadknop per fotopost (carrousel); downloadt alle foto's |
| `src/content/helpers/buttons.ts` | Knop maken, uitlijnen op het zichtbare beeld, weesknoppen opruimen |
| `src/content/item.ts` | Haalt de itemdata op en kiest de beste video-URL |
| `src/content/download.ts` | Bestandsnaam + download via blob |
| `src/content.css` | Stijlen voor de downloadknop — automatisch geïnjecteerd via manifest |
| `src/lib/` | Types (`lib/tiktok/types.ts`), logger, constanten |

### Spelers en video-id

Elke TikTok-speler (For You-feed, videopagina, modal) zit in een element met id `xgwrapper-<index>-<videoId>`. De knop komt in de eerste voorouder met `position: relative` (`findFirstRelativeAncestor`), linksboven onder de mute-knop (rechtsboven zit het "meer"-menu). TikTok hergebruikt spelers tijdens het scrollen, dus het id wordt pas bij de klik gelezen.

In de modal die opent vanaf een profiel (en bij pijltjesnavigatie) is de container én het `<video>`-element schermbreed, met het beeld gecentreerd via `object-fit: contain`. `alignButtonWithMedia()` (`helpers/buttons.ts`) rekent de horizontale offset van het zichtbare beeld uit en zet `left` inline; dat gebeurt bij elke scan en bij `resize`.

Op profielminiaturen laadt TikTok bij hover een preview-speler en haalt die weer weg. `removeOrphanedButtons()` verwijdert bij elke scan knoppen waarvan de container geen speler meer heeft; anders blijven ze achter en steken ze (door de hoge `z-index`) door de modal heen.

### Fotoposts

Fotoposts hebben geen speler maar een Swiper-carrousel: `.swiper:has([class*="ImgPhotoSlide"])` in `section[data-e2e="feed-video"]`. De Swiper staat in loop-modus, dus er zijn duplicaat-slides (bv. 24 slides voor 8 foto's). Het post-id staat in `[data-e2e="more-menu-icon"][data-more-menu-item-id]` van de kaart; als dat ontbreekt, wordt `/photo/<id>` uit de URL gebruikt. De knop wordt uitgelijnd op `.swiper-slide-active img` (slides kunnen een andere verhouding hebben) en bij `transitionend` van de Swiper opnieuw uitgelijnd, omdat schuiven geen nodes toevoegt of verwijdert.

Een klik downloadt alle foto's uit `imagePost.images[].imageURL.urlList[0]` (JPEG op volle resolutie, bv. 2160×2880). `imagePost.cover` is gelijk aan de eerste foto en wordt niet apart gedownload. `/@_/photo/<id>` bevat geen itemdata; `/@_/video/<id>` werkt ook voor fotoposts.

### Itemdata ophalen

TikToks item-API vereist ondertekende query-parameters. In plaats daarvan haalt `fetchItem()` de HTML van `/@_/video/<id>` op (elke gebruikersnaam werkt) en leest `__DEFAULT_SCOPE__['webapp.video-detail'].itemInfo.itemStruct` uit het `<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__">`. Daarin staan `author.uniqueId`, `createTime` en `video.bitrateInfo`.

`findBestVideoUrl()` kiest uit `bitrateInfo` de hoogste resolutie (dan bitrate) en neemt `PlayAddr.UrlList[0]`; de hoogste kwaliteit is vaak H.265 (`h265_hvc1`). `downloadAddr` wordt niet gebruikt.

### Poster

Naast de video wordt `video.cover` gedownload als poster (`…__poster.jpg`), zoals bij Instagram. Dat is de door de maker gekozen omslag die TikTok als thumbnail toont (bv. 1005×1461 JPEG, niet per se 9:16). `originCover` is alleen een frame uit de video in lage resolutie, `zoomCover` zijn kleine AVIF's en `dynamicCover` is een geanimeerde preview.

### Download

De video-CDN (`v16/v19-webapp-prime.tiktok.com`) geeft 403 zonder de tiktok.com-cookies; de image-CDN (`p16/p19-common-sign.tiktokcdn-eu.com`) weigert juist requests mét cookies (CORS). Daarom haalt de content script elk bestand zelf op — video's met `credentials: 'include'`, afbeeldingen (posters en foto's) met `'omit'` — en slaat het op via een blob-URL en `<a download>`. De extensie komt uit het MIME-type, omdat de image-paden niet op `.jpg` eindigen. Er zijn geen `downloads`-permissie en background nodig.

### Bestandsnaamgeving

`tiktok__<username>__<datetime>[__<nnn>][__poster].<ext>` — `<nnn>` is het 1-gebaseerde fotonummer bij fotoposts; `<datetime>` komt uit `createTime` (Unix-seconden, uploadtijd), geformatteerd als `YYYYMMDD_HHMMSS` in UTC.

## Codestijl

- Weinig commentaar; als het er staat, in het Engels en afgebroken rond 80 tekens
- Foutmeldingen en logregels in het Engels, met prefix `[tt-dl]`
- Secties in een bestand worden gescheiden met kopregels als `// DOWNLOAD \\\\…` tot 123 tekens

## ESLint

Geconfigureerd in `eslint.config.js` met `typescript-eslint` (type-aware) en `@stylistic/eslint-plugin`. Stijlregels: tabs, puntkomma's, `1tbs` brace style.

## Testen

Na een rebuild de extensie herladen in `chrome://extensions` **en** de TikTok-tabs hard verversen. Veel snelle requests naar TikTok kunnen een verificatie-captcha opleveren.
