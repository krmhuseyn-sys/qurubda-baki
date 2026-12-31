Scaled-down roads of Azerbaijan, Türkiye with its Black Sea coast, Georgia, southern Russia, Greece, the Adriatic coast, Italy, France, Geneva, Belgium and the Netherlands, used by the game "Üçüncü Skamya"

Licence and credit
  Roads, town streets, buildings, water and land use are derived from OpenStreetMap
  data as published by Overture Maps Foundation (release 2026-12-16). This data set is
  made available under the Open Database Licence (ODbL) 1.0:
  https://opendatacommons.org/licenses/odbl/1-0/
  (c) OpenStreetMap contributors, Overture Maps Foundation
  https://www.openstreetmap.org/copyright
  Anyone who asks is to be given these files.

  Land cover: (c) ESA WorldCover project / contains modified Copernicus Sentinel data
  (2020) processed by ESA WorldCover consortium, CC BY 4.0, through Overture Maps.

  Terrain heights: Mapzen Terrain Tiles, https://registry.opendata.aws/terrain-tiles
  (SRTM and GMTED2010 courtesy of the U.S. Geological Survey, ETOPO1 courtesy of NOAA).
  Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers.

  Through Overture Maps, beside OpenStreetMap: some roads (ODbL; Data from TomTom.), some buildings
  from Microsoft ML Building Footprints (ODbL), Google Open Buildings and Esri Community
  Maps (CC BY 4.0).

What is real and what is not
  Distances between towns are 1:20; roads, streets and houses are full size; heights 1:7.
  The course of each road follows the real one, smoothed. Kilometre figures are real.
  Generated: houses that fill gaps along the streets, villages, trees, power lines,
  petrol stations (invented brand), boats and the simplified models of the sights. The
  two hanging bridges stand over water that is wider than the scale would make it.
  The road between Zəngilan and Naxçıvan follows the valley of the Araz.

Files
  world.json: regions, towns, main roads and seams. w<col><row>.jpg: a picture of the lands
  with open roads, in squares of 65.5 km (64 m a pixel).
  <region>.txt: base64 of gzip of [u32 length][JSON {name:[offset,length]}][parts]:
  terrain, cover, roads, buildings, areas, points, meta. Coordinates are metres from the
  middle of the region (meta.o, in tiles of 256 m); x = east, z = south.
  europe.jpg, europe.json: the whole of Europe for the big map only (roads that are not
  open yet are grey there). Land, lakes, borders and roads: Natural Earth, public domain.

Norway terrain data © Kartverket; Austria terrain data © offene Daten Österreichs - Digitales Geländemodell (DGM) Österreich; United Kingdom terrain data © Environment Agency copyright and/or database right 2015, all rights reserved; ArcticDEM terrain data: DEM(s) were created from DigitalGlobe, Inc., imagery and funded under National Science Foundation awards 1043681, 1559691, and 1542736.
Work derived from BTN 2024 ign.es (CC BY 4.0).
