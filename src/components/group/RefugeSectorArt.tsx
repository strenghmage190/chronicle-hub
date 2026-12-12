import { axialToLatLng, hexDistance, hexPolygonVertices, latLngToAxial } from "@/lib/map/hexGrid";
import { EMPTY_REFUGE_SECTOR, refugeConnections, type RefugeSectors } from "@/lib/map/refugeMap";

export const REFUGE_HEX_SIZE = 44;
const ORIGIN = { lat: 0, lng: 0 };

export function RefugeSectorArt({ q, r, sectorKey, sectors, radius }: {
  q: number; r: number; sectorKey: string; sectors: RefugeSectors; radius: number;
}) {
  const sector = sectors[sectorKey] ?? EMPTY_REFUGE_SECTOR;
  const center = axialToLatLng(q, r, REFUGE_HEX_SIZE, ORIGIN);
  const road = refugeConnections(sectors, q, r, "hasRoad");
  const river = refugeConnections(sectors, q, r, "hasRiver");
  const vertices = hexPolygonVertices(q, r, REFUGE_HEX_SIZE, ORIGIN);
  const edges = vertices.map((a, index) => {
    const b = vertices[(index + 1) % vertices.length];
    const neighbor = latLngToAxial(a.lat + b.lat - center.lat, a.lng + b.lng - center.lng, REFUGE_HEX_SIZE, ORIGIN);
    return { a, b, neighbor };
  });
  const outside = edges.filter(({ neighbor }) => hexDistance({ q: 0, r: 0 }, neighbor) > radius);
  const roadEdges = edges.filter(({ neighbor }) => road.some((next) => next.q === neighbor.q && next.r === neighbor.r));
  const fortEdges = outside.length ? outside : [roadEdges[0] ?? edges[1]];
  const gateEdge = sector.fortification === "gate" || (sector.hasRoad && sector.fortification !== "none")
    ? fortEdges.find((edge) => roadEdges.includes(edge)) ?? fortEdges[Math.floor(fortEdges.length / 2)]
    : null;

  function line(neighbors: ReturnType<typeof refugeConnections>, continuation = false) {
    const ends = neighbors.map((neighbor) => axialToLatLng(neighbor.q, neighbor.r, REFUGE_HEX_SIZE, ORIGIN))
      .map((point) => [(center.lng + point.lng) / 2, -(center.lat + point.lat) / 2]);
    if (continuation && gateEdge && !ends.some(([x, y]) =>
      x === (gateEdge.a.lng + gateEdge.b.lng) / 2 && y === -(gateEdge.a.lat + gateEdge.b.lat) / 2)) {
      ends.push([(gateEdge.a.lng + gateEdge.b.lng) / 2, -(gateEdge.a.lat + gateEdge.b.lat) / 2]);
    }
    if (ends.length === 2) {
      return `M ${ends[0].join(" ")} Q ${center.lng} ${-center.lat} ${ends[1].join(" ")}`;
    }
    return ends.map((end) => `M ${center.lng} ${-center.lat} L ${end.join(" ")}`).join(" ");
  }

  return (
    <g pointerEvents="none" aria-hidden="true">
      <g transform={`translate(${center.lng} ${-center.lat})`} opacity={0.48}>
        {sector.refugeTerrain === "grass" && [-18, 2, 20].map((x, index) => (
          <path key={x} transform={`translate(${x} ${index % 2 ? 15 : -9})`} d="M -5 4 Q -3 0 0 4 Q 1 -5 5 4 M 0 4 L 0 -2" fill="none" stroke="#a4b375" strokeWidth={1.5} />
        ))}
        {sector.refugeTerrain === "woods" && [[-18, 5], [0, -11], [18, 7]].map(([x, y]) => (
          <path key={x} transform={`translate(${x} ${y})`} d="M -9 5 L 0 -11 L 9 5 Z M 0 5 V 10" stroke="#adc189" fill="#456040" strokeWidth={1.8} />
        ))}
        {sector.refugeTerrain === "fertile" && [-12, -6, 0, 6, 12].map((y) => (
          <path key={y} d={`M -21 ${y} Q 0 ${y - 9} 21 ${y - 2}`} fill="none" stroke="#c48d58" strokeWidth={2} />
        ))}
        {(sector.refugeTerrain === "stone" || sector.refugeTerrain === "ruin") && (
          <path d="M -24 12 L -11 -12 L -4 8 Z M 9 14 L 16 -5 L 26 7 Z" fill="#98938a" stroke="#d6cfc2" />
        )}
        {sector.refugeTerrain === "water" && (
          <path d="M -23 -9 Q -16 -13 -9 -9 T 5 -9 T 19 -9 M -20 9 Q -13 5 -6 9 T 8 9 T 22 9" fill="none" stroke="#7eb7bc" strokeWidth={1.8} />
        )}
      </g>
      {sector.hasRiver && <circle cx={center.lng} cy={-center.lat} r={5.5} fill="#598f97" />}
      <path d={line(river)} fill="none" stroke="#598f97" strokeWidth={11} strokeLinecap="round" />
      {sector.hasRoad && <circle cx={center.lng} cy={-center.lat} r={4.5} fill="#9a7957" />}
      <path d={line(road, sector.hasRoad)} fill="none" stroke="#9a7957" strokeWidth={9} strokeLinecap="round" />
      {gateEdge && (
        <circle
          className="refuge-lantern"
          cx={(gateEdge.a.lng + gateEdge.b.lng) / 2}
          cy={-(gateEdge.a.lat + gateEdge.b.lat) / 2}
          r={20}
          fill="url(#refuge-lantern)"
        />
      )}
      {sector.fortification !== "none" && fortEdges.map((edge, index) => {
        const { a, b } = edge;
        const gate = gateEdge === edge;
        return (
          <line
            key={index}
            x1={a.lng} y1={-a.lat} x2={b.lng} y2={-b.lat}
            stroke={gate ? "#e2bb75" : sector.fortification === "fence" ? "#ad7f53" : "#98978f"}
            strokeWidth={gate ? 6 : sector.fortification === "fence" ? 4 : 6}
            strokeDasharray={gate ? "14 10" : sector.fortification === "fence" ? "5 2" : undefined}
          />
        );
      })}
    </g>
  );
}
