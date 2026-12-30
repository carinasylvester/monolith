import { feature } from "topojson-client";
import land from "world-atlas/land-110m.json";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { works } from "./data";
const proj = geoNaturalEarth1().scale(200).translate([620, 330]);
const path = geoPath(proj)(feature(land as any, land.objects.land as any));
export default function Map({ rows }: { rows: typeof works }) {
  return (
    <div className="map">
      <svg viewBox="0 0 1240 575">
        <path d={path!} />
      </svg>
      {rows.map((w) => {
        const [x, y] = proj([w.x, w.y])!,
          dx = [-35, 56, -16, 42, 58, -22, 0, 18][w.i],
          dy = [-32, 38, -55, -34, 33, 46, -88, 83][w.i];
        return (
          <a
            key={w.i}
            aria-label={w.name}
            title={w.name}
            style={{
              left: x / 12.4 + "%",
              top: y / 5.75 + "%",
              transform: `translate(${dx}px,${dy}px)`,
            }}
            href={"#Work/" + w.i}
          >
            <svg width="1" height="1">
              <circle cx={-dx} cy={-dy} r="3" fill="currentColor" />
              <path stroke="currentColor" d={`M0 0L${-dx} ${-dy}`} />
            </svg>
            <span>0{w.i + 1}</span>
          </a>
        );
      })}
    </div>
  );
}
