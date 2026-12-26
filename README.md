# Qürubda Bakı

Brauzerdə işləyən 3D sürmə oyunu. Bütün Bakı real küçələri ilədir, oradan kiçildilmiş yollarla demək olar bütün Avropanı sürmək olur: Lissabon və Dublindən Moskvaya, Siciliyadan Norveç fyordlarına və Laplandiyaya qədər.

A free 3D driving game for the browser. The whole of Baku has its real streets; from there scaled-down roads run through Azerbaijan, Türkiye, Georgia and nearly all of Europe: from Lisbon and Dublin to Moscow, from Sicily to the Norwegian fjords and Lapland. Not a navigation tool.

## Oynamaq / How to play

- **Telefon:** sol tərəfdə sükan, sağ tərəfdə qaz və əyləc. **Phone:** steer on the left, gas and brake on the right.
- **Kompüter / Computer:** W A S D və ya oxlar / or the arrow keys. F: tam ekran / full screen. Z, X, H: dönmə işıqları / turn signals. G: maşının kameraları / the car's cameras.
- **Levellər / Levels:** sürdüyün kilometrlər maşınları və ölkələri açır. Biletlər və hissələr yalnız oyun pulu ilədir, əsl pulla heç nə satılmır. Kilometres that you drive open cars and countries. Tickets and parts cost game money only; nothing is sold for real money.
- **Ləqəb, rekordlar, dostlar / Nickname, records, friends:** istəyə bağlıdır. Ləqəb seçəndən sonra vaxtların, dostların maşınları və oyunun yaddaşı bazada (Supabase, Frankfurt) saxlanır, ləqəbsiz bazaya heç nə yazılmır. Optional: your times, group and saved game are kept in a database (Supabase, Frankfurt) only after you choose a nickname; without one nothing about you is stored. [Məxfilik / Privacy](mexfilik.html).
- **Ana ekran / Home screen:** Android-də Chrome təklif edəndə baş səhifədə **Ana ekrana qoy** düyməsi çıxır, iPhone-da isə Paylaş menyusundan əlavə olunur. Chrome on Android offers a button on the start page; on iPhone use the Share menu.
- Tikilməli heç nə yoxdur, istənilən sadə veb server kifayətdir. No build step, any plain web server will do: `python3 -m http.server`, then open the address it prints.

## Files

- `index.html`: the game. `worker.js`: builds the city in the background; its number work is Rust compiled to WebAssembly, packed inside the file, with a JavaScript way back.
- `parts.js`: switches of the additions (120 FPS mode, nature, ground, weather, sounds, radio, new sea, light, famous places, corner shadows, green yards, street life, online part). Set one to `false` and it is gone, nothing else has to change. / Əlavələrin açarı: birini `false` et, o hissə oyundan çıxır.
- `nat/`, `ground/`, `sky/`, `snd/`, `radio/`: the files of these additions, each with its `CREDITS.txt`.
- `landmarks.js`: the sights of Baku. `elmler.js`, `merkez.js`, `bulvar.js`, `rayon.js`: more places (Elmlər, Heydər Əliyev Centre, station, stadium, Fountains Square, theatres, boulevard, metro entrances, Crystal Hall and others). `uzaq.js`: places of the outer districts (Olympic Stadium, gymnastics arena, Bibi-Heybat mosque, an oil field, metro entrances). `adlar.js`: names of public buildings for their boards. Positions, names and outlines from the map data below, no emblem or logo is drawn. `data/`: map data of Baku; files ending in `2` hold the districts around the centre. `reg/`: the roads outside Baku, one file for each region.
- `app/`: icons and manifest for the home screen. `tex/`, `lmtex/`: surfaces and sky. `fonts/`, `vendor/`: font, 3D engine and their licences.

## Data and licences

- **Map data** (`data/`, `reg/`): © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, Overture Maps Foundation. The processed data is offered here under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Formats: `data/README.txt`, `reg/README.txt`.
- **Through Overture Maps, beside OpenStreetMap:** some roads from TomTom (ODbL); some buildings from Microsoft Global ML Building Footprints (ODbL), Google Open Buildings ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) and Esri Community Maps contributors (CC BY 4.0). Houses in Spain also: work derived from BTN 2024 ign.es (CC BY 4.0). Changed: simplified and moved to the game's scale.
- **Land cover:** © ESA WorldCover project, contains modified Copernicus Sentinel data (2020) processed by ESA WorldCover consortium, CC BY 4.0. Changed: resampled.
- **Heights of Baku:** produced using Copernicus WorldDEM-90 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-90.
- **Heights of the country roads:** [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles): SRTM and GMTED2010 courtesy of the U.S. Geological Survey, ETOPO1 courtesy of NOAA; Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers; Norway terrain data © Kartverket; Austria terrain data © offene Daten Österreichs - Digitales Geländemodell (DGM) Österreich; United Kingdom terrain data © Environment Agency copyright and/or database right 2015, all rights reserved; ArcticDEM terrain data: DEM(s) were created from DigitalGlobe, Inc., imagery and funded under National Science Foundation awards 1043681, 1559691, and 1542736. Changed: scaled.
- **Big map of all Europe** (`reg/europe.*`): land, lakes, borders and roads from [Natural Earth](https://www.naturalearthdata.com), public domain; heights from the same Terrain Tiles. Grey roads there can not be driven yet.
- **Surfaces and sky** (`tex/`, `lmtex/`): [ambientCG](https://ambientcg.com), CC0 1.0.
- **Nature, ground, skies** (`nat/`, `ground/`, `sky/`): photo scans and photographs from [Poly Haven](https://polyhaven.com) and [ambientCG](https://ambientcg.com), CC0 1.0. Lists: `CREDITS.txt` in each folder.
- **Sounds and radio** (`snd/`, `radio/`): recordings and 69 songs from [OpenGameArt](https://opengameart.org) entries offered under CC0 1.0, by HoliznaCC0, Tozan, Fupi, MintoDog, Tsorthan Grove and others. Every song with its author and source: `radio/CREDITS.txt`. Engine sounds are calculated.
- **Font** (`fonts/`): Saira Condensed, SIL Open Font License 1.1 (`fonts/OFL.txt`).
- **3D engine** (`vendor/`): three.js r180, MIT (`vendor/three-LICENSE.txt`). **Rust library in `worker.js`:** libm, MIT (`vendor/rust-libm-LICENSE.txt`).

Car, shop and petrol station names are invented. Heights and looks of some buildings are estimates.
