import type { StyleSpecification, ExpressionSpecification } from "maplibre-gl";
import type { Locale } from "@/content/i18n";

/**
 * The route console's satellite view, built in code so it can adapt to the screen and the language.
 *
 * - Imagery: Esri World Imagery. On high-density screens the tiles are requested one zoom level deeper
 *   (tileSize 128), so a 2x display gets one image pixel per screen pixel instead of a stretched tile.
 * - Relief: AWS terrain tiles (Terrarium) as real 3D terrain plus a soft hillshade, so the Hejaz and Asir
 *   mountains stand up in the Kingdom view. Riyadh itself is flat, so city flyovers are unaffected.
 * - Labels and roads: crisp vector text and lines from OpenFreeMap (OpenMapTiles schema) laid over the
 *   imagery, in the visitor's language, instead of label images baked into the tilted photo.
 * - Globe and atmosphere: the Kingdom view curves with the earth under a daylight sky.
 * No key is needed for any of it.
 */

export const SATELLITE = "satellite";

const OFM = "https://tiles.openfreemap.org";
const FONT = ["Noto Sans Regular"];
const FONT_BOLD = ["Noto Sans Bold"];

const nameExpr = (locale: Locale): ExpressionSpecification =>
  locale === "ar"
    ? ["coalesce", ["get", "name:ar"], ["get", "name"]]
    : ["coalesce", ["get", "name:en"], ["get", "name:latin"], ["get", "name"]];

const roadClass = (...c: string[]): ExpressionSpecification => ["match", ["get", "class"], c, true, false];

export function satelliteStyle(locale: Locale, dpr = 1): StyleSpecification {
  const name = nameExpr(locale);
  const sharp = dpr >= 1.5;
  return {
    version: 8,
    name: "MSG satellite",
    glyphs: `${OFM}/fonts/{fontstack}/{range}.pbf`,
    projection: { type: ["interpolate", ["linear"], ["zoom"], 6, "vertical-perspective", 8, "mercator"] },
    sky: {
      "sky-color": "#6fa3dc",
      "horizon-color": "#cfe0f1",
      "fog-color": "#d9e6f2",
      "sky-horizon-blend": 0.55,
      "horizon-fog-blend": 0.7,
      "fog-ground-blend": 0.82,
      "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 7, 0.9, 10, 0],
    },
    terrain: { source: "dem", exaggeration: 1.35 },
    sources: {
      imagery: {
        type: "raster",
        tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
        tileSize: sharp ? 128 : 256,
        maxzoom: 19,
        attribution: "Imagery © Esri, Maxar, Earthstar Geographics",
      },
      dem: {
        type: "raster-dem",
        tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
        encoding: "terrarium",
        tileSize: 256,
        maxzoom: 13,
        attribution: "Terrain: Mapzen, AWS Open Data",
      },
      vec: {
        type: "vector",
        url: `${OFM}/planet`,
        attribution: '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
      },
    },
    layers: [
      { id: "bg", type: "background", paint: { "background-color": "#0b1220" } },
      {
        id: "imagery",
        type: "raster",
        source: "imagery",
        paint: {
          "raster-contrast": 0.1,
          "raster-saturation": 0.12,
          "raster-brightness-min": 0.02,
          "raster-brightness-max": 0.98,
          "raster-resampling": "linear",
          "raster-fade-duration": 250,
        },
      },
      {
        id: "relief",
        type: "hillshade",
        source: "dem",
        maxzoom: 12,
        paint: {
          "hillshade-exaggeration": ["interpolate", ["linear"], ["zoom"], 4, 0.45, 11, 0.12],
          "hillshade-shadow-color": "rgba(10,14,28,0.55)",
          "hillshade-highlight-color": "rgba(255,246,230,0.25)",
          "hillshade-accent-color": "rgba(0,0,0,0)",
        },
      },

      // roads, the way hybrid maps draw them: faint at first, firmer for the big ones
      {
        id: "road-major-case",
        type: "line",
        source: "vec",
        "source-layer": "transportation",
        minzoom: 9,
        filter: roadClass("motorway", "trunk"),
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "rgba(0,0,0,0.35)",
          "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 9, 1.6, 14, 5, 18, 22],
          "line-blur": 1,
        },
      },
      {
        id: "road-major",
        type: "line",
        source: "vec",
        "source-layer": "transportation",
        minzoom: 8,
        filter: roadClass("motorway", "trunk"),
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#ffd98a",
          "line-opacity": ["interpolate", ["linear"], ["zoom"], 8, 0.5, 13, 0.62, 17, 0.4],
          "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 8, 0.6, 14, 2.6, 18, 13],
        },
      },
      {
        id: "road-mid",
        type: "line",
        source: "vec",
        "source-layer": "transportation",
        minzoom: 11,
        filter: roadClass("primary", "secondary"),
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#ffffff",
          "line-opacity": ["interpolate", ["linear"], ["zoom"], 11, 0.22, 14, 0.42, 17, 0.3],
          "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 11, 0.6, 14, 1.8, 18, 9],
        },
      },
      {
        id: "road-minor",
        type: "line",
        source: "vec",
        "source-layer": "transportation",
        minzoom: 14,
        filter: roadClass("tertiary", "minor"),
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#ffffff",
          "line-opacity": ["interpolate", ["linear"], ["zoom"], 14, 0, 15, 0.18, 17, 0.22],
          "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 14, 0.5, 18, 5],
        },
      },
      {
        id: "border-country",
        type: "line",
        source: "vec",
        "source-layer": "boundary",
        filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]],
        paint: { "line-color": "rgba(255,255,255,0.75)", "line-width": ["interpolate", ["linear"], ["zoom"], 3, 0.8, 8, 1.6], "line-dasharray": [3, 2] },
      },
      {
        id: "border-region",
        type: "line",
        source: "vec",
        "source-layer": "boundary",
        minzoom: 5,
        maxzoom: 10,
        filter: ["all", ["==", ["get", "admin_level"], 4], ["!=", ["get", "maritime"], 1]],
        paint: { "line-color": "rgba(255,255,255,0.35)", "line-width": 0.8, "line-dasharray": [2, 2] },
      },

      // labels: screen-facing vector text with a soft dark halo, readable at any tilt
      {
        id: "label-road",
        type: "symbol",
        source: "vec",
        "source-layer": "transportation_name",
        minzoom: 13,
        filter: roadClass("motorway", "trunk", "primary", "secondary"),
        layout: {
          "symbol-placement": "line",
          "text-field": name,
          "text-font": FONT,
          "text-size": ["interpolate", ["linear"], ["zoom"], 13, 10.5, 17, 13],
          "text-max-angle": 30,
          "text-padding": 6,
          "symbol-spacing": 320,
          "text-pitch-alignment": "viewport",
          "text-rotation-alignment": "map",
        },
        paint: { "text-color": "#ffffff", "text-halo-color": "rgba(8,12,22,0.85)", "text-halo-width": 1.4, "text-halo-blur": 0.4 },
      },
      {
        id: "label-area",
        type: "symbol",
        source: "vec",
        "source-layer": "place",
        minzoom: 11,
        filter: ["match", ["get", "class"], ["suburb", "neighbourhood", "quarter"], true, false],
        layout: {
          "text-field": name,
          "text-font": FONT,
          "text-size": ["interpolate", ["linear"], ["zoom"], 11, 11, 16, 14],
          "text-transform": locale === "ar" ? "none" : "uppercase",
          "text-letter-spacing": locale === "ar" ? 0 : 0.08,
          "text-max-width": 8,
          "text-padding": 8,
          "text-pitch-alignment": "viewport",
        },
        paint: { "text-color": "#f3f6fb", "text-halo-color": "rgba(8,12,22,0.8)", "text-halo-width": 1.5, "text-halo-blur": 0.5 },
      },
      {
        id: "label-town",
        type: "symbol",
        source: "vec",
        "source-layer": "place",
        minzoom: 7,
        maxzoom: 13,
        filter: ["match", ["get", "class"], ["town"], true, false],
        layout: {
          "text-field": name,
          "text-font": FONT,
          "text-size": ["interpolate", ["linear"], ["zoom"], 7, 11, 12, 15],
          "text-max-width": 8,
          "text-pitch-alignment": "viewport",
        },
        paint: { "text-color": "#ffffff", "text-halo-color": "rgba(8,12,22,0.85)", "text-halo-width": 1.5, "text-halo-blur": 0.5 },
      },
      {
        id: "label-city",
        type: "symbol",
        source: "vec",
        "source-layer": "place",
        minzoom: 4,
        maxzoom: 12.5,
        filter: ["match", ["get", "class"], ["city"], true, false],
        layout: {
          "text-field": name,
          "text-font": FONT_BOLD,
          "text-size": ["interpolate", ["linear"], ["zoom"], 4, ["case", ["<=", ["get", "rank"], 4], 13, 11], 8, ["case", ["<=", ["get", "rank"], 4], 19, 15], 12, 22],
          "text-max-width": 8,
          "text-pitch-alignment": "viewport",
          "symbol-sort-key": ["get", "rank"],
        },
        paint: { "text-color": "#ffffff", "text-halo-color": "rgba(8,12,22,0.9)", "text-halo-width": 1.8, "text-halo-blur": 0.6 },
      },
      {
        id: "label-country",
        type: "symbol",
        source: "vec",
        "source-layer": "place",
        maxzoom: 7,
        filter: ["==", ["get", "class"], "country"],
        layout: {
          "text-field": name,
          "text-font": FONT_BOLD,
          "text-size": ["interpolate", ["linear"], ["zoom"], 3, 12, 6, 16],
          "text-transform": locale === "ar" ? "none" : "uppercase",
          "text-letter-spacing": locale === "ar" ? 0 : 0.18,
          "text-max-width": 7,
          "text-pitch-alignment": "viewport",
        },
        paint: { "text-color": "rgba(255,255,255,0.92)", "text-halo-color": "rgba(8,12,22,0.75)", "text-halo-width": 1.6 },
      },
      {
        id: "label-water",
        type: "symbol",
        source: "vec",
        "source-layer": "water_name",
        maxzoom: 9,
        layout: { "text-field": name, "text-font": FONT, "text-size": 12, "text-letter-spacing": locale === "ar" ? 0 : 0.12, "text-max-width": 7, "text-pitch-alignment": "viewport" },
        paint: { "text-color": "#cfe6ff", "text-halo-color": "rgba(6,22,48,0.7)", "text-halo-width": 1.2 },
      },
    ],
  };
}
