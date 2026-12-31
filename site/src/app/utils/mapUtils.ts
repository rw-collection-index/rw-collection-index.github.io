import { MapInfo } from "../types/types";

interface MapImplementation {
    url: (region: string, room: string, slugcat: string) => string;
    // "REGION/slugcat" pairs, taken from the map's own region list
    coverage: Set<string>;
}

function coverage(...groups: [slugcats: string, regions: string][]): Set<string> {
    const pairs = new Set<string>();
    groups.forEach(([slugcats, regions]) =>
        slugcats.split(" ").forEach(slugcat => regions.split(" ").forEach(region => pairs.add(`${region}/${slugcat}`))));
    return pairs;
}

const HENPEMAZ_DIFFICULTIES = ["white", "yellow", "red"];

// checked but left out, as they cover nothing the maps below do not:
// https://rain-world-map.github.io and https://noblecat57.github.io (copies of the Downpour map),
// https://rainworldmc.github.io/Rain-World-Interactive-Map and https://vlad269139.github.io/Rain-World-Interactive-Map (copies of the Henpemaz map),
// https://rainwatchermap.github.io (does not support room links, Watcher regions are a subset of the alduris watcher map).
const MAPS: Record<string, MapImplementation> = {
    "watcher": {
        url: (region, room) => `https://alduris.github.io/watcher-map/map.html?region=${region}&room=${room}`,
        coverage: coverage(
            ["watcher", "CC HI LF SH SU WARA WARB WARC WARD WARE WARF WARG WAUA WBLA WDSR WGWR WHIR WMPA WORA WPGA WPTA WRFA WRFB WRRA WRSA WSKA WSKB WSKC WSKD WSSR WSUR WTDA WTDB WVWA WVWB"],
        ),
    },
    "downpour": {
        url: (region, room, slugcat) => `https://rain-world-downpour-map.github.io/map.html?slugcat=${slugcat}&region=${region}&room=${room}`,
        coverage: coverage(
            ["white yellow red gourmand artificer rivulet spear saint", "CC GW HI LF SB SI SU VS"],
            ["white yellow red gourmand artificer rivulet spear", "DS SH UW"],
            ["white yellow red gourmand rivulet saint", "MS SL"],
            ["white yellow red gourmand artificer spear", "SS"],
            ["white yellow gourmand", "OE"],
            ["artificer spear", "LM"],
            ["artificer", "LC"],
            ["rivulet", "RM"],
            ["spear", "DM"],
            ["saint", "CL HR UG"],
        ),
    },
    "alduris-mod-map": {
        url: (region, room, slugcat) => `https://alduris.github.io/mod-map/map.html?slugcat=${slugcat}&region=${region}&room=${room}`,
        coverage: coverage(
            ["white yellow red gourmand artificer rivulet spear saint inv", "AB AK BI BL BUS BY F1 FR GH GS HW ML RA RF SC SE SK UF"],
            ["white yellow red gourmand artificer rivulet spear inv", "CW FO FT HC LW MF PA PV SD TM US UU"],
            ["white yellow red gourmand artificer rivulet spear saint inv beacon begonia gravelslug incandescent photomaniac", "HH"],
            ["white yellow red", "DW HG WP"],
            ["white yellow gourmand", "MT"],
            ["yellow", "XD"],
            ["saint", "NF XM"],
            ["begonia", "CE JW RP"],
            ["droughtwanderer", "FS IS MW OL"],
        ),
    },
    // pre-Downpour mods, its other regions are covered by newer maps; selects the slugcat by difficulty index
    "henpemaz-modded": {
        url: (region, room, slugcat) => `https://henpemaz.github.io/Rain-World-Interactive-Map/map.html?region=${region}&room=${room}&modded=on&difficulty=${HENPEMAZ_DIFFICULTIES.indexOf(slugcat)}`,
        coverage: coverage(
            ["white yellow red", "AR CG FB FI RW SW TR UB"],
        ),
    },
    // the only map with Inv, its interface is in Chinese
    "sc": {
        url: (region, room, slugcat) => `https://rain-world-map-sc.github.io/map.html?slugcat=${slugcat}&region=${region}&room=${room}`,
        coverage: coverage(
            ["inv", "CC DS GW HI LF SB SH SI SL SS SU UW VS"],
        ),
    },
};

export function generateMapLinkFromMapInfo(mapInfo: MapInfo | undefined): string | null {
    if (!mapInfo) return null;
    const { region, room, mapSlugcat, impl } = mapInfo;
    if (!region || !room || !mapSlugcat || impl === "none") return null;

    const map = impl ? MAPS[impl] : Object.values(MAPS).find(candidate => candidate.coverage.has(`${region}/${mapSlugcat}`));
    return map ? map.url(region, `${region}_${room}`, mapSlugcat) : null;
}

export function hasMapLocations(dialogue: { metadata: { map?: MapInfo[] } }): boolean {
    return !!(dialogue.metadata.map && dialogue.metadata.map.length > 0);
}

export function getMapLocations(dialogue: { metadata: { map?: MapInfo[] } }): MapInfo[] {
    return dialogue.metadata.map ?? [];
}
