import Filter from "./Filter";
import { createRoot } from "react-dom/client";
import { useState, useEffect, lazy, Suspense } from "react";
import { works, essays } from "./data";
import { Elevation } from "./Models";
import Entrance from "./Entrance";
import "./style.css";
const Room = lazy(() => import("./Room")),
  MapView = lazy(() => import("./Map"));
const num = (i: number) => String(i + 1).padStart(2, "0");
const routes = ["Gallery", "Archive", "Light", "Material", "Models", "Essays"];
function Logo() {
  return (
    <svg viewBox="0 0 52 40" width="48" fill="currentColor" aria-hidden="true">
      {[0, 16, 32].map((x) => (
        <path key={x} d={`M${x} 9l13 -8v30l-13 8z`} />
      ))}
    </svg>
  );
}
function Shell() {
  const [hash, set] = useState(location.hash),
    [menu, toggle] = useState(false),
    [scrolled, scroll] = useState(false);
  const [page, id] = hash.slice(1).split("/"),
    idx = Math.abs(Math.trunc(Number(id))) % 8 || 0;
  useEffect(() => {
    function change() {
      set(location.hash);
      toggle(false);
      window.scrollTo(0, 0);
      requestAnimationFrame(() =>
        document.querySelector("main")?.focus({ preventScroll: true }),
      );
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") toggle(false);
    }
    const move = () => scroll(scrollY > 50);
    window.addEventListener("scroll", move);
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", key);
  }, []);
  const home = !page || page === "Home" || ![...routes, "Work"].includes(page);
  return (
    <>
      <header className={home && !menu && !scrolled ? "clear" : ""}>
        <a
          className="brand"
          href="#Home"
          onClick={() => {
            toggle(false);
            window.scrollTo(0, 0);
          }}
          aria-label="Monolith home"
        >
          <Logo />
          {!home && "MONOLITH"}
        </a>
        <nav>
          {["Exhibition", "Archive", "Studies", "Essays"].map((x, i) => (
            <a
              key={x}
              className={
                [
                  home || page === "Gallery",
                  page === "Archive" || page === "Work",
                  ["Models", "Light", "Material"].includes(page),
                  page === "Essays",
                ][i]
                  ? "active"
                  : ""
              }
              href={"#" + routes[[0, 1, 2, 5][i]]}
            >
              {x}
            </a>
          ))}
        </nav>
        <button
          className="menu"
          aria-expanded={menu}
          onClick={() => toggle(!menu)}
        >
          {menu ? "Close" : "Menu"}
          <b />
        </button>
      </header>
      {menu && (
        <aside>
          {routes.map((r, i) => (
            <a key={r} onClick={() => toggle(false)} href={"#" + r}>
              <small>{num(i)}</small>
              {r}
              {i === 2 || i === 3 ? " study" : ""} ↗
            </a>
          ))}
        </aside>
      )}
      <main tabIndex={-1} inert={menu} key={hash}>
        <Suspense
          fallback={<section className="page">Preparing exhibition…</section>}
        >
          {home ? (
            <>
              <Entrance enter={() => (location.hash = "Gallery")} />
              <Index />
            </>
          ) : page === "Archive" ? (
            <Archive />
          ) : page === "Work" ? (
            <Detail i={idx % 8} />
          ) : page === "Essays" ? (
            <Essay />
          ) : (
            <Room page={page} initial={idx % 8} />
          )}
        </Suspense>
      </main>
    </>
  );
}
function Index() {
  return (
    <section className="page">
      <small>
        <i />
        Exhibition guide
      </small>
      <h2>Explore</h2>
      {[
        "Virtual gallery",
        "Global archive",
        "Light study",
        "Material study",
        "Massing models",
        "Essays",
      ].map((a, i) => (
        <a className="line" key={a} href={"#" + routes[i]}>
          <small>{num(i)}</small>
          {a}
          <span>↗</span>
        </a>
      ))}
      <footer>
        MONOLITH &nbsp; / &nbsp; A digital museum of brutalist architecture
        <br />
        Entrance plate — AI-assisted visualisation of a fictional museum.
        Archive photographs credited individually.
      </footer>
    </section>
  );
}
function Archive() {
  const [filters, set] = useState(["", "", ""]),
    [map, show] = useState(true);
  const keys = ["country", "architect", "decade"] as const;
  const rows = works.filter((w) =>
    keys.every((k, j) => !filters[j] || filters[j] === w[k]),
  );
  return (
    <section className="page">
      <small>
        <i />
        Collection / {num(7)} works
      </small>
      <h2>Global archive</h2>
      <div className="toolbar">
        {keys.map((key, j) => (
          <Filter
            key={key}
            value={filters[j]}
            label={["Country", "Architect", "Completion decade"][j]}
            options={Array.from(new Set(works.map((w) => w[key]))).sort()}
            onChange={(x) => set(filters.map((v, k) => (k === j ? x : v)))}
          />
        ))}
        <button onClick={() => set(["", "", ""])}>Reset</button>
        <button onClick={() => show(!map)}>
          {map ? "Hide map −" : "Show map +"}
        </button>
      </div>
      {map && <MapView rows={rows} />}
      {!rows.length && <p>No works match these filters.</p>}
      {rows.map((w) => (
        <a className="row" key={w.i} href={"#Work/" + w.i}>
          <small>{num(w.i)}</small>
          <img alt="" src={"./" + w.i + ".webp"} />
          <strong>{w.name}</strong>
          <small>{w.city}</small>
          <small>{w.dates}</small>↗
        </a>
      ))}
    </section>
  );
}
function Detail({ i }: { i: number }) {
  const w = works[i];
  return (
    <article className="page">
      <a className="micro" href="#Archive">
        ← Archive / {num(i)}
      </a>
      <h2>{w.name}</h2>
      <div className="detail">
        <div>
          <img src={"./" + i + ".webp"} alt={w.name + " exterior"} />
          <footer>
            Photograph © <a href={w.photo}>{w.credit}</a> ·{" "}
            <a href={"https://creativecommons.org/licenses/" + w.license + "/"}>
              CC {w.license.replace("/", " ").toUpperCase()}
            </a>{" "}
            · resized, monochrome display
          </footer>
        </div>
        <div>
          <small>
            {w.city}, {w.country} / {w.dates}
            <br />
            {w.y.toFixed(3)}° N &nbsp; {Math.abs(w.x).toFixed(3)}°{" "}
            {w.x < 0 ? "W" : "E"}
          </small>
          <h3>{w.architect}</h3>
          <a className="action" href={"#Models/" + i}>
            Study model ↗
          </a>
          <h3>{w.title}</h3>
          <p>{w.history}</p>
          <p>{w.structure}</p>
          <Elevation i={i} />
          <p>{w.note}</p>
          <a className="micro" href={w.source}>
            Historical source ↗
          </a>
        </div>
      </div>
      <a className="line" href={"#Work/" + ((i + 1) % 8)}>
        Next / {works[(i + 1) % 8].name} ↗
      </a>
    </article>
  );
}
function Essay() {
  return (
    <section className="page">
      <small>
        <i />
        Reading room / Four essays
      </small>
      <h2>On concrete</h2>
      {essays.map(([title, cat, a, b, c, i], j) => (
        <article key={title} className="detail">
          <a href={"#Work/" + i}>
            <img loading="lazy" src={"./" + i + ".webp"} alt={works[i].name} />
            <small>{works[i].name} ↗</small>
          </a>
          <div>
            <small>
              {num(j)} / {cat}
            </small>
            <h3>{title}</h3>
            <p>{a}</p>
            <p>{b}</p>
            <p>{c}</p>
          </div>
        </article>
      ))}
      <a
        className="micro"
        href="https://www.moma.org/collection/terms/brutalist-architecture"
      >
        Further reading / MoMA ↗
      </a>
    </section>
  );
}
createRoot(document.getElementById("root")!).render(<Shell />);
