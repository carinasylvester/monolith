import { density as pixelDensity } from "./resolution";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, ContactShadows, useTexture } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as T from "three";
import { gsap } from "gsap";
import { works } from "./data";
import { concrete } from "./concrete";
import { Model } from "./Models";
import ratios from "./ratios.json";
type Vec = [number, number, number];
function Wall({
  p,
  s,
  tex,
  color = "white",
  density = 4.5,
}: {
  p: Vec;
  s: Vec;
  tex?: T.Texture;
  color?: string;
  density?: number;
}) {
  const [stone, normal, ao, rough] = useTexture([
    "./concrete_wall_009.jpg",
    "./nor_gl.jpg",
    "./ao.jpg",
    "./rough.jpg",
  ]);
  stone.colorSpace = T.SRGBColorSpace;
  for (const t of [stone, normal, ao, rough]) {
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 12;
  }
  const surface = tex
    ? {
        map: stone,
        normalMap: normal,
        aoMap: ao,
        roughnessMap: rough,
        normalScale: new T.Vector2(1.45, 1.45),
      }
    : { map: tex, bumpMap: tex, bumpScale: 0.022 };
  const geo = useMemo(() => {
    const g = new T.BoxGeometry(...s),
      uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      const axis = Math.floor(i / 8);
      uv.setXY(
        i,
        (uv.getX(i) * s[axis === 0 ? 2 : 0]) / density,
        (uv.getY(i) * s[axis === 1 ? 2 : 1]) / density,
      );
    }
    return g;
  }, [...s, density]);
  return (
    <mesh castShadow receiveShadow position={p} geometry={geo}>
      <meshStandardMaterial color={color} {...surface} roughness={0.91} />
    </mesh>
  );
}
function Sun({ time = 10 }: { time?: number }) {
  const a = ((time - 6) / 12) * Math.PI,
    s = Math.sin(a),
    warm = new T.Color("#ff944c").lerp(new T.Color("#fff9ee"), s);

  return (
    <>
      <hemisphereLight args={["#e0e8f5", "#c8aa90", 0.55 + s * 0.72]} />
      <directionalLight
        position={[-12 * Math.cos(a), s * 13, 5]}
        color={warm}
        intensity={1.65 + 3 * s}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-normalBias={0.009}
        shadow-radius={1.35}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
    </>
  );
}
function Pavilion({
  time,
  tex,
  ctrl,
}: {
  time: number;
  tex: T.Texture;
  ctrl: any;
}) {
  const s = Math.sin(((time - 6) * Math.PI) / 12);
  const sky = new T.Color("#e5a279").lerp(new T.Color("#c4d3e0"), s);
  return (
    <>
      <color attach="background" args={[sky]} />
      <fog attach="fog" args={[sky, 18, 44]} />
      <Sun time={time} />
      <Wall p={[0, -0.18, 0]} s={[80, 0.36, 80]} tex={tex} />
      <Wall p={[-3.6, 2, -3]} s={[6.8, 4, 0.6]} tex={tex} />
      <Wall p={[4.75, 2, -3]} s={[4.5, 4, 0.6]} tex={tex} />
      <Wall p={[-1, 3, -6.6]} s={[14, 6, 0.6]} tex={tex} />
      {[-2, -0.7, 0.6, 1.9].map((x) => (
        <Wall key={x} p={[x, 2.55, -4.6]} s={[0.42, 5.1, 2.7]} tex={tex} />
      ))}
      <Wall p={[-2, 6.15, -3.9]} s={[5, 1.6, 5.5]} tex={tex} />
      <Wall p={[-2, 5, -5]} s={[5, 1.8, 3.3]} tex={tex} />
      <Wall p={[-3, 2.9, 0]} s={[1.2, 5.8, 6.8]} tex={tex} />
      <Wall p={[3.85, 2.6, -0.8]} s={[1.2, 5.2, 4.4]} tex={tex} />
      <Wall p={[1, 4.85, 2]} s={[10, 1.9, 2.7]} tex={tex} />
      <Wall p={[-5.5, 1.7, -0.1]} s={[1, 3.4, 8]} tex={tex} />
      {Array.from({ length: 7 }, (_, j) => (
        <Wall
          key={j}
          tex={tex}
          p={[-1.8 + j * 0.79, 4.04, -1.06]}
          s={[0.24, 0.34, 3.55]}
        />
      ))}
      {Array.from({ length: 6 }, (_, j) => (
        <Wall
          key={j}
          tex={tex}
          p={[1, 0.08 + j * 0.16, 2 - j * 0.31]}
          s={[6.7, 0.16, 7 - j * 0.62]}
        />
      ))}
      <OrbitControls
        ref={ctrl}
        target={[0, 3.25, 0]}
        minDistance={6}
        maxDistance={32}
        maxPolarAngle={1.65}
        enablePan={false}
      />
    </>
  );
}
// Soft contact shade beneath the print, the plinth and the wall junction.
function Shade({
  p,
  w,
  h,
  flat = false,
  opacity = 0.55,
}: {
  p: Vec;
  w: number;
  h: number;
  flat?: boolean;
  opacity?: number;
}) {
  return (
    <mesh position={p} rotation-x={flat ? -Math.PI / 2 : 0}>
      <planeGeometry args={[w, h]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={{ strength: { value: opacity } }}
        vertexShader={`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={`varying vec2 v; uniform float strength;
      void main(){vec2 d=abs(v-.5)*2.;float a=(1.-smoothstep(.64,1.,d.x))*(1.-smoothstep(.62,1.,d.y));gl_FragColor=vec4(.035,.029,.02,a*strength);}`}
      />
    </mesh>
  );
}
function Bay({
  j,
  slot = j,
  tex,
  inspect,
  aspect,
}: {
  j: number;
  slot?: number;
  tex: T.Texture;
  inspect: () => void;
  aspect: number;
}) {
  const photo = useTexture("./" + j + ".webp");
  photo.colorSpace = T.SRGBColorSpace;
  photo.anisotropy = 12;
  const mobile = aspect < 1.18;
  const r = ratios[j],
    h = mobile ? Math.min(3.34, 4.68 / r) : Math.min(4.22, 6.24 / r),
    w = h * r;
  const px = mobile ? 0 : -0.78,
    py = mobile ? 4.49 : 3.01;
  const mx = mobile ? 1.03 : w * 0.5 + 1.055,
    mz = mobile ? -1.35 : -1.66;
  const plinth = mobile ? 0.92 : 1.24,
    span = mobile ? 1.98 : 2.47;
  const number = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 768;
    const g = c.getContext("2d")!;
    g.fillStyle = "#161512";
    g.font = "bold 878px Arial";
    g.letterSpacing = "-63px";
    g.fillText("0" + (j + 1), 12, 681);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [j]);
  useEffect(() => () => number.dispose(), [number]);
  const point = {
    onPointerOver: () => document.body.classList.add("over-art"),
    onPointerOut: () => document.body.classList.remove("over-art"),
  };
  return (
    <group position={[slot * 15, 0, 0]}>
      <Wall tex={tex} p={[0, 5, -3]} s={[15, 10, 0.55]} density={5.5} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Wall
            tex={tex}
            p={[side * 7.21, 4.95, -0.1]}
            s={[0.58, 9.9, 5.5]}
            color="#9e9c98"
          />
          <Shade p={[side * 6.92, 3, -2.71]} w={2.7} h={16} opacity={0.28} />
        </group>
      ))}
      <Wall
        tex={tex}
        p={[-6.85, 4.7, 2.65]}
        s={[1.3, 9.4, 0.18]}
        color="#787674"
      />
      <Wall
        tex={tex}
        p={[6.85, 4.7, 2.65]}
        s={[1.3, 9.4, 0.18]}
        color="#787674"
      />
      <Wall tex={tex} p={[0, 7.9, 3.4]} s={[15, 0.6, 4.8]} />
      <Wall tex={tex} p={[0, 7.92, -2.55]} s={[15, 0.64, 0.84]} />
      <Shade p={[0, 0.006, -2.58]} flat w={22} h={1.22} opacity={0.48} />
      <Shade p={[0, 0.04, -2.71]} w={22} h={1.4} opacity={0.24} />
      <mesh
        position={
          mobile
            ? [-1.59, 1.54, -2.7]
            : [px - w / 2 - 1.53, py + h / 2 - 0.55, -2.7]
        }
        scale={mobile ? 0.76 : 1}
      >
        <planeGeometry args={[1.94, 1.455]} />
        <meshBasicMaterial
          map={number}
          toneMapped={false}
          transparent
          opacity={0.9}
        />
      </mesh>
      <group position={[px, py, -2.548]} onClick={inspect} {...point}>
        <Shade
          p={[0.04, -0.09, -0.149]}
          w={(w + 0.62) * 1.26}
          h={(h + 0.62) * 1.26}
          opacity={0.57}
        />
        <Wall p={[0, 0, 0]} s={[w + 0.38, h + 0.38, 0.205]} color="#171614" />
        <mesh position-z={0.106}>
          <planeGeometry args={[w + 0.28, h + 0.28]} />
          <meshBasicMaterial color="#ebe8df" toneMapped={false} />
        </mesh>
        <mesh position-z={0.111}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={photo} toneMapped={false} />
        </mesh>
      </group>
      <group
        position={[mx, 0, mz]}
        onClick={() => (location.hash = "Models/" + j)}
        {...point}
      >
        <Shade
          flat
          p={[0, 0.009, 0]}
          w={span * 1.5}
          h={span * 1.24}
          opacity={0.76}
        />
        <Wall
          p={[0, 0.046, 0]}
          s={[span - 0.15, 0.092, span * 0.74 - 0.15]}
          color="#161513"
        />
        <Wall
          p={[0, plinth / 2 + 0.041, 0]}
          s={[span, plinth - 0.082, span * 0.74]}
          tex={tex}
          color="#95928e"
          density={3.3}
        />
        <Wall
          p={[0, plinth + 0.014, 0]}
          s={[span - 0.055, 0.028, span * 0.74 - 0.055]}
          color="#171716"
        />
        <Wall
          p={[0, plinth + 0.05, 0]}
          s={[span + 0.03, 0.054, span * 0.74 + 0.03]}
          color="#777570"
        />
        <Shade flat p={[0, plinth + 0.083, 0]} w={span} h={span * 0.7} />
        <group
          position={[0, plinth + 0.084, 0]}
          rotation-y={j === 4 || j === 6 ? -0.19 : 0.07}
          scale={(mobile ? 0.295 : 0.39) * (j === 0 ? 0.88 : 1)}
        >
          <Model i={j} />
        </group>
      </group>
    </group>
  );
}
// The sun stays in world space. Align the long axis of its shadow map
// with the row of rooms, so the entire exhibition fits a single fixed pass.
function GalleryLight({ mobile }: { mobile: boolean }) {
  const { gl, invalidate } = useThree();
  const sun = useRef<T.DirectionalLight>(null);
  const target = useMemo(() => {
    const t = new T.Object3D();
    t.position.set(52.5, 3, 0);
    return t;
  }, []);
  useLayoutEffect(() => {
    const shadow = sun.current!.shadow;
    shadow.camera.up.set(0, 5, -10.52).normalize();
    shadow.camera.updateProjectionMatrix();
    shadow.autoUpdate = false;
    shadow.needsUpdate = true;
    invalidate();
  }, [mobile, invalidate]);
  return (
    <>
      <primitive object={target} />
      <hemisphereLight args={["#e0e8f5", "#c8aa90", 1.13]} />
      <directionalLight
        ref={sun}
        target={target}
        position={[52.5 - 7.05 * 7, 3 + 10.52 * 7, 35]}
        color="#ffebce"
        intensity={4.08}
        castShadow
        shadow-mapSize={[Math.min(8192, gl.capabilities.maxTextureSize), 1280]}
        shadow-camera-left={-71}
        shadow-camera-right={71}
        shadow-camera-top={8.5}
        shadow-camera-bottom={-8.5}
        shadow-camera-near={34}
        shadow-camera-far={160}
        shadow-normalBias={0.014}
        shadow-bias={-0.00003}
        shadow-radius={1.15}
      />
    </>
  );
}
function Gallery({
  i,
  tex,
  inspect,
}: {
  i: number;
  tex: T.Texture;
  inspect: () => void;
}) {
  const { camera, invalidate, size } = useThree();
  const aspect = size.width / size.height,
    mobile = aspect < 1.18;
  const last = useRef(i);
  useLayoutEffect(() => {
    const cy = mobile ? 3.16 : 2.73;
    const viewHeight = mobile
      ? Math.max(7.48, 5.96 / aspect)
      : Math.max(6.48, 15.05 / aspect);
    // The two bookend replicas let the next/previous arrows cross the end of the gallery in one slide.
    const currentSlot = camera.position.x / 15;
    const slot =
      i === 0 && currentSlot > 6 ? 8 : i === 7 && currentSlot < 1 ? -1 : i;
    const tween = gsap.to(camera.position, {
      x: slot * 15,
      onComplete: () => {
        camera.position.x = i * 15;
        invalidate();
      },
      y: cy,
      z: viewHeight / (2 * Math.tan((Math.PI * 21) / 180)) - 2.51,
      duration:
        last.current === i ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 0
          : Math.min(1.45, 0.72 + Math.abs(currentSlot - slot) * 0.14),
      ease: "power2.inOut",
      onUpdate: () => {
        camera.lookAt(camera.position.x, cy, -3);
        invalidate();
      },
    });
    last.current = i;
    return () => {
      tween.kill();
      document.body.classList.remove("over-art");
    };
  }, [i, size]);
  return (
    <>
      <color attach="background" args={["#292723"]} />
      <GalleryLight mobile={mobile} />
      <directionalLight position={[4, 3, 5]} intensity={0.56} />
      <directionalLight position={[-4, 5, 2]} intensity={1.38} />
      <Wall
        p={[52.5, -0.25, 0]}
        s={[160, 0.5, 44]}
        tex={tex}
        color="#aba9a3"
        density={6}
      />
      <Bay slot={-1} j={7} aspect={aspect} inspect={inspect} tex={tex} />
      <Bay slot={8} j={0} aspect={aspect} inspect={inspect} tex={tex} />
      {works.map((w) => (
        <Bay aspect={aspect} inspect={inspect} key={w.i} j={w.i} tex={tex} />
      ))}
    </>
  );
}
// Reframe the actual geometry in camera space. Keep the visitor's viewing
// direction when switching assemblies, and leave ordinary orbit/zoom alone.
function StudyObject({
  i,
  wire,
  exploded,
  ctrl,
}: {
  i: number;
  wire: boolean;
  exploded: boolean;
  ctrl: React.RefObject<any>;
}) {
  const root = useRef<T.Group>(null);
  const { camera, size, invalidate } = useThree();
  useLayoutEffect(() => {
    const orbit = ctrl.current,
      node = root.current;
    if (!orbit || !node || !(camera instanceof T.PerspectiveCamera)) return;
    const direction = camera.position.clone().sub(orbit.target).normalize();
    const center = new T.Box3()
      .setFromObject(node, true)
      .getCenter(new T.Vector3());
    const up = new T.Vector3(0, 1, 0);
    const right = up.clone().cross(direction).normalize();
    up.crossVectors(direction, right);
    const vertical = Math.tan((camera.fov * Math.PI) / 360);
    const horizontal = (vertical * size.width) / size.height;
    const v = new T.Vector3();
    let distance = 3;
    node.traverse((part) => {
      if (!(part instanceof T.Mesh || part instanceof T.LineSegments)) return;
      const positions = part.geometry.attributes.position;
      for (let k = 0; k < positions.count; k++) {
        v.fromBufferAttribute(positions, k)
          .applyMatrix4(part.matrixWorld)
          .sub(center);
        const extent = Math.max(
          Math.abs(v.dot(right)) / (horizontal * 0.84),
          Math.abs(v.dot(up)) / (vertical * 0.78),
        );
        distance = Math.max(distance, v.dot(direction) + extent);
      }
    });
    orbit.target.copy(center);
    camera.position.copy(center).addScaledVector(direction, distance);
    orbit.update();
    invalidate();
  }, [size.width, size.height, i, exploded, camera, ctrl, invalidate]);
  return (
    <group ref={root} rotation-y={i === 4 || i === 6 ? 0.49 : 0}>
      <Model i={i} wire={wire} explode={exploded} />
    </group>
  );
}
const labels = [
  "Board-formed",
  "Exposed aggregate",
  "Weathering",
  "Tie holes & pores",
];
const descriptions = [
  "Timber shuttering leaves seams and a negative impression of the grain.",
  "Removing the surface paste exposes stones of different sizes and colours.",
  "Runoff collects dirt along the same paths each time it rains.",
  "Form ties leave regular recesses. Trapped air creates smaller, irregular voids.",
];
const probe = document.createElement("canvas").getContext("webgl2");
const hasGL = !!probe;
probe?.getExtension("WEBGL_lose_context")?.loseContext();
export default function Room({
  page,
  initial,
}: {
  page: string;
  initial: number;
}) {
  const [i, set] = useState(initial),
    [wire, toggle] = useState(false),
    [exploded, explode] = useState(false),
    [time, hour] = useState(8.5),
    [kind, change] = useState(0),
    [reset, restart] = useState(0);
  const gallery = page === "Gallery",
    light = page === "Light",
    mat = page === "Material",
    models = page === "Models";
  const tex = useMemo(
    () => (mat ? concrete((kind + 1) % 4) : new T.Texture()),
    [kind, mat],
  );
  useEffect(() => () => tex.dispose(), [tex]);
  const ref = useRef<any>(null);
  const closeup = useRef<HTMLDialogElement>(null);
  const inspect = () => closeup.current?.showModal();
  const [narrow, setNarrow] = useState(() => innerWidth < 740);
  const [ratio, setRatio] = useState(() =>
    pixelDensity(innerWidth, innerHeight),
  );
  useEffect(() => {
    const resize = () => {
      setNarrow(innerWidth < 740);
      setRatio(pixelDensity(innerWidth, innerHeight));
    };
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  useEffect(() => {
    if (!gallery) return;
    const onKey = (e: KeyboardEvent) => {
      if (
        closeup.current?.open ||
        document.querySelector("aside") ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey
      )
        return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        set((n) => (n + (e.key === "ArrowRight" ? 1 : 7)) % 8);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gallery]);
  const touch = useRef<[number, number] | null>(null);

  const pos: Vec = gallery
    ? [1.2, 2.5, 8]
    : light
      ? [7.8, 3.3, narrow ? 21 : 15]
      : mat
        ? [0.35, 0.07, 3.1]
        : [5, 3.3, 8];
  const zoom = (factor: number) => {
    const ctrl = ref.current;
    if (!ctrl) return;
    ctrl.object.position
      .sub(ctrl.target)
      .multiplyScalar(factor)
      .add(ctrl.target);
    ctrl.update();
  };
  return (
    <section
      className={gallery ? "room exhibit" : models ? "room viewer" : "room"}
    >
      {!gallery && (
        <div className="tools">
          {["Light", "Material", "Models"].map((x) => (
            <a className={x === page ? "selected" : ""} key={x} href={"#" + x}>
              {x}
              {x === "Models" ? "" : " study"}
            </a>
          ))}

          {!gallery && hasGL && (
            <button className="resetCamera" onClick={() => restart(reset + 1)}>
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M3 2v6h6M3 8a7.5 7.5 0 1 1 .4 5.3" />
              </svg>{" "}
              Reset view
            </button>
          )}
        </div>
      )}
      <div
        className={"stage " + page}
        onTouchStart={(e) => {
          touch.current =
            e.touches.length === 1
              ? [e.touches[0].clientX, e.touches[0].clientY]
              : null;
        }}
        onTouchEnd={(e) => {
          if (!gallery || !touch.current) return;
          const dx = e.changedTouches[0].clientX - touch.current[0],
            dy = e.changedTouches[0].clientY - touch.current[1];
          touch.current = null;
          if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6)
            set((n) => (n + (dx < 0 ? 1 : 7)) % 8);
        }}
        tabIndex={gallery ? -1 : 0}
        aria-label={
          gallery
            ? "Virtual gallery. Left and right arrows change exhibits."
            : "3D view. Arrow keys rotate, plus and minus zoom."
        }
        onKeyDown={(e) => {
          const c = ref.current;
          if (!c) return;
          if (e.key === "+" || e.key === "=") zoom(0.82);
          if (e.key === "-") zoom(1.22);
          if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            if (e.key === "ArrowRight" || e.key === "ArrowLeft")
              c.setAzimuthalAngle(
                c.getAzimuthalAngle() + (e.key === "ArrowLeft" ? 0.16 : -0.16),
              );
            else
              c.setPolarAngle(
                c.getPolarAngle() + (e.key === "ArrowUp" ? -0.12 : 0.12),
              );
            c.update();
          }
        }}
      >
        {hasGL ? (
          <Canvas
            key={reset}
            shadows
            camera={{ position: pos, fov: 42 }}
            dpr={ratio}
            gl={{ antialias: true }}
            frameloop="demand"
          >
            {gallery ? (
              <Gallery inspect={inspect} i={i} tex={tex} />
            ) : light ? (
              <Pavilion ctrl={ref} time={time} tex={tex} />
            ) : mat ? (
              <>
                <Sun time={time} />
                <mesh receiveShadow>
                  <boxGeometry args={[3.3, 2.4, 0.25]} />
                  <meshStandardMaterial
                    map={tex}
                    bumpMap={tex}
                    bumpScale={0.022}
                    roughness={0.91}
                  />
                </mesh>
                <OrbitControls
                  ref={ref}
                  minDistance={0.55}
                  maxDistance={6}
                  maxPolarAngle={2.35}
                  minPolarAngle={0.8}
                  minAzimuthAngle={-1.25}
                  maxAzimuthAngle={1.25}
                />
              </>
            ) : (
              <>
                <Sun />
                <OrbitControls ref={ref} minDistance={2} maxDistance={42} />
                <StudyObject i={i} wire={wire} exploded={exploded} ctrl={ref} />
                <ContactShadows
                  key={i + String(exploded)}
                  position={[0, -0.025, 0]}
                  opacity={0.62}
                  scale={12}
                  resolution={512}
                  blur={1.35}
                  far={5}
                  frames={1}
                />
              </>
            )}
          </Canvas>
        ) : (
          <>
            <img
              className="fallback"
              src={
                mat
                  ? (tex.image as HTMLCanvasElement).toDataURL()
                  : light
                    ? "./hall.webp"
                    : "./" + i + ".webp"
              }
            />
            <small>Static view · WebGL unavailable</small>
          </>
        )}
        {!gallery && hasGL && (
          <div className="hint">
            <small>
              {narrow
                ? "Drag to orbit · Pinch to zoom"
                : "Drag to orbit · Scroll to zoom"}
            </small>
            {
              <>
                <button aria-label="Zoom in" onClick={() => zoom(0.82)}>
                  +
                </button>
                <button aria-label="Zoom out" onClick={() => zoom(1.22)}>
                  −
                </button>
              </>
            }
          </div>
        )}
      </div>
      {(gallery || models) && (
        <dialog
          className="closeup"
          aria-label="Photograph and wall label"
          ref={closeup}
        >
          <div className="print">
            <img src={"./" + i + ".webp"} alt={works[i].name + " exterior"} />
            <section>
              <button onClick={() => closeup.current?.close()}>Close ×</button>
              <strong>0{i + 1}</strong>
              <h3>{works[i].name}</h3>
              <div>{works[i].architect}</div>
              <small>
                {works[i].city} / {works[i].dates}
              </small>
              <a href={"#Work/" + i}>Building record ↗</a>
              <footer>
                Photograph © <a href={works[i].photo}>{works[i].credit}</a>
              </footer>
            </section>
          </div>
        </dialog>
      )}
      {gallery && (
        <div className="sequence" aria-label="Choose an exhibit">
          {works.map((w) => (
            <button
              key={w.i}
              aria-label={"Go to " + w.name}
              aria-current={i === w.i ? "step" : undefined}
              onClick={() => set(w.i)}
            >
              <span>
                0{w.i + 1} / {w.name}
              </span>
            </button>
          ))}
        </div>
      )}
      <div className="controls">
        {gallery || models ? (
          <>
            {gallery ? (
              <>
                <div className="caption" aria-live="polite">
                  <small>
                    <i />
                    Virtual gallery &nbsp; / &nbsp; 0{i + 1} of 08
                  </small>
                  <h3>
                    <a href={"#Work/" + i}>{works[i].name} ↗</a>
                  </h3>
                </div>
                <div className="byline">
                  {works[i].architect}
                  <small>
                    {works[i].city} &nbsp; / &nbsp; {works[i].dates}
                  </small>
                </div>
                <div className="actions">
                  <button onClick={inspect}>View photo ⤢</button>
                  <a href={"#Models/" + i}>Study model ↗</a>
                </div>
              </>
            ) : (
              <div className="identity">
                <button
                  className="reference"
                  onClick={inspect}
                  aria-label="View photo"
                  title="View photograph"
                >
                  <img src={"./" + i + ".webp"} alt="" />
                  <span aria-hidden="true">⤢</span>
                </button>
                <div aria-live="polite">
                  <small>
                    <i />0{i + 1} / 08 &nbsp; Schematic model
                  </small>
                  <h3>
                    <a href={"#Work/" + i}>{works[i].name} ↗</a>
                  </h3>
                </div>
              </div>
            )}
            {models && hasGL && (
              <div className="modelOptions">
                <div className="modes" role="group" aria-label="Surface">
                  <button aria-pressed={!wire} onClick={() => toggle(false)}>
                    <svg aria-hidden="true" viewBox="0 0 20 20">
                      <path
                        fill="currentColor"
                        d="M10 1 18 5.4 10 10 2 5.4ZM1.5 7l7.6 4.3V20l-7.6-4.4Zm17 0v8.6L11 20v-8.7Z"
                      />
                    </svg>
                    Material
                  </button>
                  <button aria-pressed={wire} onClick={() => toggle(true)}>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.25"
                    >
                      <path d="M10 1 18 5.5V15L10 19.5 2 15V5.5ZM2 5.5 10 10 18 5.5M10 10v9.5M10 1v9L2 15m8-5 8 5" />
                    </svg>
                    Wireframe
                  </button>
                </div>
                <button
                  className="separate"
                  role="switch"
                  aria-checked={exploded}
                  onClick={() => explode(!exploded)}
                >
                  <span aria-hidden="true" /> Exploded view
                </button>
              </div>
            )}
            <div className="step">
              <button
                aria-label="Previous work"
                onClick={() => set((i + 7) % 8)}
              >
                ←
              </button>
              <button aria-label="Next work" onClick={() => set((i + 1) % 8)}>
                →
              </button>
            </div>
          </>
        ) : (
          <>
            {mat ? (
              <div>
                <div className="choices">
                  {labels.map((x, j) => (
                    <button
                      key={x}
                      aria-pressed={j === kind}
                      onClick={() => change(j)}
                    >
                      {x}
                    </button>
                  ))}
                </div>
                <p>{descriptions[kind]}</p>
              </div>
            ) : (
              <div>
                <small>
                  <i />
                  Solar study / Fictional pavilion
                </small>
                <h3>Light & mass</h3>
              </div>
            )}
            {hasGL && (
              <label>
                {String(Math.floor(time)).padStart(2, "0")}:
                {String(Math.round((time % 1) * 60)).padStart(2, "0")}
                <input
                  aria-label="Time of day"
                  type="range"
                  min={6}
                  max={18}
                  step={0.25}
                  value={time}
                  onChange={(e) => hour(+e.target.value)}
                />
              </label>
            )}
          </>
        )}
      </div>
    </section>
  );
}
