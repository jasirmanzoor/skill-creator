import type { StyleSpecification } from "maplibre-gl";

/**
 * The route console's daylight satellite view. With a MapTiler key (NEXT_PUBLIC_MAPTILER_KEY) it uses MapTiler's
 * hybrid style; without one it uses Esri's World Imagery, high-resolution aerial photography that needs no key, with
 * Esri's road and place-name layers drawn over it so the streets read.
 */
const MAPTILER_KEY = process.env.NEXT_PUBLIC_MAPTILER_KEY || "";
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services";
const raster = (path: string, attribution?: string) => ({
  type: "raster" as const,
  tiles: [`${ESRI}/${path}/MapServer/tile/{z}/{y}/{x}`],
  tileSize: 256,
  maxzoom: 19,
  ...(attribution ? { attribution } : {}),
});

const ESRI_SATELLITE: StyleSpecification = {
  version: 8,
  sources: {
    imagery: raster("World_Imagery", "Imagery © Esri, Maxar, Earthstar Geographics"),
    roads: raster("Reference/World_Transportation"),
    places: raster("Reference/World_Boundaries_and_Places"),
  },
  layers: [
    { id: "imagery", type: "raster", source: "imagery", paint: { "raster-fade-duration": 0 } },
    { id: "roads", type: "raster", source: "roads", paint: { "raster-opacity": 0.55, "raster-fade-duration": 0 } },
    { id: "places", type: "raster", source: "places", paint: { "raster-opacity": 0.9, "raster-fade-duration": 0 } },
  ],
};

export const SATELLITE_STYLE: string | StyleSpecification = MAPTILER_KEY
  ? `https://api.maptiler.com/maps/hybrid/style.json?key=${MAPTILER_KEY}`
  : ESRI_SATELLITE;
