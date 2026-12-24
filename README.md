# Qürubda Bakı

Brauzerdə işləyən 3D sürmə oyunu. Bakının mərkəzi real küçələri ilədir, oradan kiçildilmiş yollarla Amsterdama qədər sürmək olur: Azərbaycan, Türkiyə və Qara dəniz sahili, Gürcüstan, Rusiyanın cənubu, Yunanıstan, Albaniya, Monteneqro, Xorvatiya, Sloveniya, İtaliya, Monako, Fransa, İsveçrə, Belçika və Niderland.

A free 3D driving game for the browser. Central Baku has its real streets; from there scaled-down roads lead as far as Amsterdam, through Azerbaijan, Türkiye and its Black Sea coast, Georgia, southern Russia, Greece, Albania, Montenegro, Croatia, Slovenia, Italy, Monaco, France, Switzerland, Belgium and the Netherlands. Not a navigation tool.

## Oynamaq / How to play

- **Telefon:** sol tərəfdə sükan, sağ tərəfdə qaz və əyləc. **Phone:** steer on the left, gas and brake on the right.
- **Kompüter / Computer:** W A S D və ya oxlar / or the arrow keys. F: tam ekran / full screen.
- **Ana ekran / Home screen:** Android-də Chrome təklif edəndə baş səhifədə **Ana ekrana qoy** düyməsi çıxır, iPhone-da isə Paylaş menyusundan əlavə olunur. Chrome on Android offers a button on the start page; on iPhone use the Share menu.
- Tikilməli heç nə yoxdur, istənilən sadə veb server kifayətdir. No build step, any plain web server will do: `python3 -m http.server`, then open the address it prints.

## Files

- `index.html`: the game. `worker.js`: builds the city in the background; its number work is Rust compiled to WebAssembly, packed inside the file, with a JavaScript way back.
- `landmarks.js`: the sights of Baku. `data/`: map data of central Baku. `reg/`: the roads outside Baku, one file for each region.
- `app/`: icons and manifest for the home screen. `tex/`, `lmtex/`: surfaces and sky. `fonts/`, `vendor/`: font, 3D engine and their licences.

## Data and licences

- **Map data** (`data/`, `reg/`): © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, Overture Maps Foundation. The processed data is offered here under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Formats: `data/README.txt`, `reg/README.txt`.
- **Through Overture Maps, beside OpenStreetMap:** some roads from TomTom (ODbL); some buildings from Microsoft Global ML Building Footprints (ODbL), Google Open Buildings ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) and Esri Community Maps contributors (CC BY 4.0). Changed: simplified and moved to the game's scale.
- **Land cover:** © ESA WorldCover project, contains modified Copernicus Sentinel data (2020) processed by ESA WorldCover consortium, CC BY 4.0. Changed: resampled.
- **Heights of Baku:** produced using Copernicus WorldDEM-90 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-90.
- **Heights of the country roads:** [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles): SRTM and GMTED2010 courtesy of the U.S. Geological Survey, ETOPO1 courtesy of NOAA; Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers. Changed: scaled.
- **Big map of all Europe** (`reg/europe.*`): land, lakes, borders and roads from [Natural Earth](https://www.naturalearthdata.com), public domain; heights from the same Terrain Tiles. Grey roads there can not be driven yet.
- **Surfaces and sky** (`tex/`, `lmtex/`): [ambientCG](https://ambientcg.com), CC0 1.0.
- **Font** (`fonts/`): Saira Condensed, SIL Open Font License 1.1 (`fonts/OFL.txt`).
- **3D engine** (`vendor/`): three.js r180, MIT (`vendor/three-LICENSE.txt`). **Rust library in `worker.js`:** libm, MIT (`vendor/rust-libm-LICENSE.txt`).

Car, shop and petrol station names are invented. Heights and looks of some buildings are estimates.
