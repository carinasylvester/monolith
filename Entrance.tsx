import { density } from "./resolution";
import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as T from "three";
gsap.registerPlugin(ScrollTrigger);
// Project the plate back onto a relief in camera space. Shared vertices keep the joints closed.
function relief(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(90, 1, 0.1, 100);
  const tex = new T.TextureLoader().load("./hall.webp", () => render(0));
  tex.colorSpace = T.SRGBColorSpace;
  const p: number[] = [],
    uv: number[] = [];
  const v = (x: number, y: number, d: number) => {
    p.push((x / 400 - 1) * d, (1 - y / 225) * d, -d);
    uv.push(x / 800, 1 - y / 450);
  };
  const face = (...a: number[][]) => {
    for (let i = 2; i < a.length; i++)
      for (const b of [a[0], a[i - 1], a[i]]) v(b[0], b[1], b[2]);
  };
  const a = [534, 59, 4],
    b = [534, 214, 4],
    c = [111, 244, 10],
    d = [190, 267, 7],
    e = [225, 313, 7],
    f = [800, 264, 8],
    g = [800, 341, 8],
    h = [800, 352, 9],
    j = [372, 383, 12],
    k = [0, 210, 4],
    l = [0, 437, 4],
    m = [274, 389, 9],
    n = [0, 450, 3],
    o = [800, 450, 3];
  face(k, c, d, e, m, l);
  face(c, a, b, e, d);
  face(a, f, g, b);
  face(b, g, h, j, e);
  face(e, j, m);
  face(l, m, j, h, o, n);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { plate: { value: tex } },
    vertexShader: `varying vec3 q;void main(){q=vec3(uv,1.)*(-position.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D plate;varying vec3 q;void main(){gl_FragColor=texture2D(plate,q.xy/q.z);
 #include <colorspace_fragment>
 }`,
  });
  scene.add(new T.Mesh(geo, mat));
  function render(t: number) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = density(w, h);
    if (
      canvas.width !== Math.floor(w * ratio) ||
      canvas.height !== Math.floor(h * ratio)
    )
      renderer.setDrawingBufferSize(w, h, ratio);
    camera.position.set(t * 0.16, -t * 2.35, -t * 2.8);
    camera.setViewOffset(w, h / 1.4, 0, (-h * 0.4) / 1.4, w, h);
    camera.aspect = 1;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  return {
    render,
    dispose() {
      tex.dispose();
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    },
  };
}
export default function Entrance({ enter }: { enter: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = box.current!,
      canvas = el.querySelector("canvas")!;
    let model: ReturnType<typeof relief> | undefined;
    try {
      if (canvas.getContext("webgl2")) model = relief(canvas);
    } catch {}
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onRefresh: (s) => model?.render(s.progress),
      onUpdate: (s) => {
        let t = s.progress;
        el.style.setProperty("--t", String(t));
        model?.render(t);
      },
    });
    return () => {
      trigger.kill();
      model?.dispose();
    };
  }, []);
  return (
    <div className="track" ref={box}>
      <section className="hero">
        <div className="plate" />
        <div className="relief">
          <canvas aria-hidden="true" />
        </div>
        <h1>
          <svg
            viewBox="0 0 1000 180"
            preserveAspectRatio="none"
            role="img"
            aria-label="Monolith"
          >
            <text
              x="-11"
              y="176"
              textLength="1009"
              lengthAdjust="spacingAndGlyphs"
            >
              MONOLITH
            </text>
          </svg>
        </h1>
        <div className="tip" />
        <div className="tag">
          <i />A digital museum of
          <br />
          brutalist architecture
        </div>
        <div className="base">
          <button onClick={enter}>
            <span aria-hidden="true" className="down">
              ↓
            </span>
            Enter exhibition
          </button>
          <small>Scroll to explore</small>
          <small>Fig. 01 &nbsp; / &nbsp; The Monolith</small>
        </div>
      </section>
    </div>
  );
}
