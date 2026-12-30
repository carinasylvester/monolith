import * as T from "three";
import { useMemo } from "react";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
// Dimensions are relative. Repetitions suggest façade rhythm rather than counted dwellings.
type Block = [
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  depth: number,
  tilt?: number,
  sides?: number,
  shade?: number,
  yaw?: number,
];
function blocks(i: number) {
  const a: Block[] = [],
    add = (...b: Block) => a.push(b);
  if (i === 0) {
    // Three triangular residential towers above low perimeter terraces.
    for (const [x, z] of [
      [-1.85, -0.36],
      [0, -1.42],
      [1.8, -0.12],
    ]) {
      add(x, 2, z, 0.93, 4, 0.93, 0, 3, 1);
      for (let j = 0; j < 39; j++)
        add(x, 0.37 + j * 0.094, z, 1.22, 0.036, 1.22, 0, 3);
      add(x, 4.06, z, 0.83, 0.16, 0.83, 0, 3);
      add(x + 0.03, 4.2, z, 0.47, 0.14, 0.47, 0, 3);
    }
    add(0, 0.085, 0, 5.25, 0.17, 3.9);
    for (const [x, z, w, d] of [
      [0, 1.53, 4.75, 0.54],
      [-1.91, 0.68, 0.58, 1.2],
      [1.85, 0.82, 0.58, 0.75],
      [0, -0.55, 2.55, 0.58],
    ]) {
      add(x, 0.58, z, w, 0.7, d, 0, 0, 1);
      for (let j = 0; j < 8; j++)
        add(x, 0.27 + j * 0.098, z, w + 0.08, 0.041, d + 0.12);
    }
  } else if (i === 1) {
    add(0, 0.25, -0.22, 4.7, 0.5, 2.6, 0, 0, 2);
    add(0, 1.04, -0.35, 4.1, 1.33, 2.15, 0, 0, 1);
    for (const x of [-2, -1.68, -0.82, 0.72, 1.94])
      add(x, 0.89, 1.05, 0.16, 1.78, 0.51);
    for (const [x, y, w] of [
      [-1.22, 1.37, 0.68],
      [0, 1.24, 1.33],
      [1.24, 1.11, 0.89],
    ]) {
      add(x, y, 1.05, w, 0.69, 1.18);
      add(x, y + 0.06, 1.651, w * 0.78, 0.34, 0.03, 0, 0, 1);
      for (let k = -1; k <= 1; k++)
        add(x + k * w * 0.23, y + 0.06, 1.68, 0.05, 0.4, 0.09);
    }
    add(0, 2.16, 0, 4.79, 1, 2.8, 0, 0, 1);
    for (let j = 0; j < 4; j++) add(0, 1.68 + j * 0.33, 0, 5, 0.094, 3.19);
    for (let j = 0; j < 27; j++) add(j * 0.186 - 2.418, 2.17, 0, 0.067, 1, 3.2);
    add(0, 2.76, 0, 5.05, 0.18, 3.27);
  } else if (i === 2) {
    // Sample of a staggered stack, not a reconstruction of all 354 units.
    for (let j = 0; j < 10; j++)
      for (let k = 0; k < 8; k++) {
        if (j >= [4, 7, 10, 9, 5, 7, 9, 6][k]) continue;
        const x = (k - 3.5) * 0.61 + (j % 2) * 0.13,
          y = j * 0.34 + 0.17,
          z = ((j * 2 + k) % 4) * 0.28 - 0.47;
        add(x, y, z, 0.6, 0.33, 1.38);
        add(x, y, z + 0.697, 0.42, 0.174, 0.016, 0, 0, 1);
        add(x + 0.07, y, z + 0.713, 0.023, 0.18, 0.021);
        if ((k + j) % 3 === 0) add(x, y + 0.19, z + 0.48, 0.61, 0.067, 0.42);
      }
  } else if (i === 3) {
    add(0, 0.09, 0, 4.4, 0.18, 3);
    add(-0.65, 1.55, -0.5, 1.7, 3.1, 1.8);
    add(1, 1, -0.75, 1.55, 2, 1.45);
    for (let j = 0; j < 4; j++) {
      add(-0.14 * j, 0.25 + j * 0.52, 0, 5 - j * 0.58, 0.19, 3.7 - j * 0.47);
      add(
        -0.12 * j,
        0.5 + j * 0.52,
        0.22,
        3.66 - j * 0.57,
        0.43,
        2.41 - j * 0.37,
        0,
        0,
        1,
      );
      for (let u = -1; u <= 1; u++)
        add(
          -0.12 * j + u * (1.57 - j * 0.26),
          0.5 + j * 0.52,
          1.43 - j * 0.185,
          0.084,
          0.46,
          0.101,
        );
    }
  } else if (i === 4) {
    // Genex: two distinct shafts, round vertical cores and a single high link.
    add(-0.82, 1.81, 0, 1.05, 3.62, 0.7, 0, 0, 1);
    add(0.82, 1.68, 0, 1.03, 3.36, 0.7);
    for (const x of [-1.34, -0.29, 0.29, 1.34]) {
      const h = x < 0 ? 3.73 : x < 1 ? 4.06 : 3.49;
      add(x, h / 2, 0, 0.34, h, 0.78, 0, 32);
    }
    for (let j = 0; j < 29; j++)
      add(-0.82, 0.19 + j * 0.121, 0, 0.94, 0.03, 0.77);
    for (let j = 0; j < 26; j++)
      add(0.82, 0.17 + j * 0.124, 0, 0.94, 0.014, 0.713);
    add(0, 3.43, 0, 0.72, 0.32, 0.46);
    add(0, 3.44, 0.24, 0.53, 0.091, 0.018, 0, 0, 1);
    add(0.29, 3.95, 0, 0.74, 0.2, 0.74, 0, 40);
    add(0.29, 4.11, 0, 0.56, 0.14, 0.56, 0, 40, 1);
    add(0.29, 4.22, 0, 0.57, 0.08, 0.57, 0, 40);
    add(0.29, 4.38, 0, 0.044, 0.31, 0.044, 0, 12);
  } else if (i === 6) {
    add(0.33, 1.98, 0, 2.22, 3.96, 0.65, 0, 0, 1);
    for (let j = 0; j < 30; j++)
      add(0.33, 0.14 + j * 0.13, 0.045, 2.27, 0.043, 0.84);
    for (const x of [-0.77, 0.99, 1.43]) add(x, 2, 0, 0.088, 4, 0.92);
    add(-1.26, 2.06, 0, 0.37, 4.12, 0.61);
    for (let j = 0; j < 10; j++)
      add(-0.91, 0.37 + j * 0.39, 0, 0.52, 0.115, 0.32);
    add(-1.29, 3.85, 0.26, 0.44, 0.45, 1.16);
    add(-1.29, 3.83, 0.85, 0.35, 0.21, 0.02, 0, 0, 1);
  } else if (i === 5) {
    add(0, 0.88, 0, 1.46, 1.76, 1.46, 0, 0, 1);
    for (const x of [-1, 1])
      for (const z of [-0.58, -0.19, 0.19, 0.58]) {
        add(x * 1.32, 0.98, z, 0.136, 2.47, 0.135, -x * 0.67);
        add(
          z,
          0.98,
          x * 1.32,
          0.136,
          2.47,
          0.135,
          -x * 0.67,
          0,
          0,
          -Math.PI / 2,
        );
      }
    for (let j = 0; j < 6; j++) {
      const w = [2.56, 3.45, 4.18, 3.48, 2.78, 2.05][j],
        y = 1.34 + j * 0.346;
      for (const axis of [0, 1]) {
        const d = w * 0.61;
        add(0, y, 0, axis ? d : w, 0.092, axis ? w : d);
        add(
          0,
          y + 0.171,
          0,
          (axis ? d : w) - 0.1,
          0.27,
          (axis ? w : d) - 0.1,
          0,
          0,
          1,
        );
        add(0, y + 0.315, 0, axis ? d : w, 0.052, axis ? w : d);
      }
    }
  } else {
    add(0, 0.36, -0.44, 3.22, 0.72, 2.05, 0, 0, 1);
    for (let j = 0; j < 3; j++)
      add(0, 1.2 + j * 0.965, -0.36 + j * 0.225, 3.5, 0.966, 2.43 + j * 0.45);
    add(0, 0.16, 1.38, 1.09, 0.11, 2.23);
    add(1.02, 3.04, 1.85, 0.81, 0.64, 0.44);
    add(1.02, 3.04, 2.08, 0.67, 0.51, 0.022, 0, 0, 1);
    for (const z of [-0.85, 0.72])
      add(1.772, 3.25, z, 0.065, 0.28, 0.52, 0, 0, 1);
  }
  return a;
}
export function Model({
  i,
  wire = false,
  explode = false,
}: {
  i: number;
  wire?: boolean;
  explode?: boolean;
}) {
  // Batch components into one draw call, retaining separate faces for the exploded view.
  const geometry = useMemo(() => {
    const elements = blocks(i).map(
      ([x, y, z, w, h, d, r = 0, sides = 0, shade = 0, yaw = 0]) => {
        const part = sides
          ? new T.CylinderGeometry(0.5, 0.5, 1, sides)
          : new T.BoxGeometry();
        part.scale(w, h, d).rotateZ(r).rotateY(yaw);
        part.translate(
          x * (explode ? 1.24 : 1),
          y * (explode ? 1.5 : 1),
          z * (explode ? 1.45 : 1),
        );
        const tint = new T.Color(["#ded6c6", "#696968", "#af8269"][shade]);
        const color = new T.BufferAttribute(
          new Float32Array(part.attributes.position.count * 3),
          3,
        );
        for (let n = 0; n < color.count; n++)
          color.setXYZ(n, tint.r, tint.g, tint.b);
        part.setAttribute("color", color);
        return part;
      },
    );
    const merged = mergeGeometries(elements);
    elements.forEach((g) => g.dispose());
    return merged;
  }, [i, explode]);
  const outline = useMemo(
    () => (wire ? new T.EdgesGeometry(geometry, 18) : null),
    [geometry, wire],
  );
  if (outline)
    return (
      <lineSegments geometry={outline}>
        <lineBasicMaterial color="#242321" />
      </lineSegments>
    );
  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.84} />
    </mesh>
  );
}
export function Elevation({ i }: { i: number }) {
  return (
    <figure
      style={{ margin: "34px 0", borderBlock: "1px solid", paddingBlock: 14 }}
    >
      <figcaption>
        <small>Fig. 0{i + 1} / Massing elevation · schematic</small>
      </figcaption>
      <svg
        viewBox="-3 -4.8 6 5.1"
        role="img"
        aria-label="Interpretive front elevation of the building"
        style={{ width: "100%", maxHeight: 300 }}
      >
        <g stroke="#25231f" strokeWidth=".014">
          <path d="M-3 0H3" />
          <path d="M0 -4.55V.3" stroke="#ed4d1c" strokeDasharray=".06 .04" />
          {blocks(i)
            .sort((a, b) => a[2] + a[5] / 2 - b[2] - b[5] / 2)
            .filter((b) => !b[9])
            .map(([x, y, z, w, h, d, r, , shade], k) => (
              <rect
                key={k}
                x={x - w / 2}
                y={-y - h / 2}
                width={w}
                height={h}
                transform={`rotate(${(-(r || 0) * 180) / Math.PI} ${x} ${-y})`}
                fill={
                  shade === 1
                    ? "#85837f"
                    : z + d / 2 > 1
                      ? "#e7e4de"
                      : "#c9c7c0"
                }
              />
            ))}
        </g>
      </svg>
    </figure>
  );
}
