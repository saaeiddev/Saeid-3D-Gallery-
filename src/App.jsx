import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Box, Camera, Check, ChevronDown, Command, Cpu, Disc3, ExternalLink, Expand, Github, Layers3, LoaderCircle, Menu, MousePointer2, Plus, Search, Sparkles, Upload, X } from "lucide-react";
import { MODELS } from "./data/models.js";
import { HeroScene, ModelPreview } from "./Scene.jsx";

const FILTERS = ["All assets", "Characters", "Creatures", "Mecha", "Animation", "Your work"];

function ModelCard({ item, index, onOpen, onFeature }) {
  return (
    <article className="asset-card">
      <button className="asset-visual" type="button" onClick={() => onOpen(item)} aria-label={"Inspect " + item.name}>
        <div className="asset-backdrop" />
        <ModelPreview item={item} />
        <span className="asset-counter">0{index + 1} / 0{MODELS.length}</span>
        <span className={"asset-type " + (item.demo ? "demo" : "original")}>{item.demo ? "DEMO ASSET" : "ORIGINAL WORK"}</span>
        <span className="asset-inspect"><Expand size={14} /> INSPECT MODEL</span>
      </button>
      <div className="asset-info">
        <div className="asset-index">{item.title}</div>
        <h3>{item.name}</h3>
        <div className="asset-meta"><span>{item.category}</span><i /> <span>{item.type}</span></div>
        <div className="asset-actions">
          <button type="button" className="text-action" onClick={() => onOpen(item)}>OPEN VIEWER <ArrowUpRight size={13} /></button>
          <button type="button" className="feature-action" onClick={() => onFeature(item)}>SET AS FEATURED</button>
        </div>
      </div>
    </article>
  );
}

function DetailModal({ item, onClose, onFeature }) {
  useEffect(() => {
    if (!item) return undefined;
    const previousOverflow = document.body.style.overflow;
    const handleKey = (event) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [item, onClose]);

  if (!item) return null;
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="model-modal" role="dialog" aria-modal="true" aria-label={item.name + " 3D viewer"}>
        <button className="modal-x" type="button" onClick={onClose} aria-label="Close viewer"><X size={18} /></button>
        <div className="modal-canvas">
          <ModelPreview item={item} detail />
          <div className="modal-canvas-label"><span className="live-dot" /> REALTIME / THREE.JS</div>
          <div className="modal-drag"><MousePointer2 size={13} /> ROTATE · ZOOM · EXPLORE</div>
        </div>
        <div className="modal-details">
          <div className="eyebrow-line">ASSET FILE / {item.id.toUpperCase()}</div>
          <div className="modal-number">0{item.id.length} <span>— 3D OBJECT</span></div>
          <h2>{item.name}</h2>
          <div className="modal-category">{item.category} <span>·</span> {item.type}</div>
          <p>{item.description}</p>
          <div className="detail-specs">
            <div><span>COLLECTION</span><strong>SAEID / 3D</strong></div>
            <div><span>FORMAT</span><strong>GLTF / GLB</strong></div>
            <div><span>YEAR</span><strong>{item.year}</strong></div>
          </div>
          <button className="primary-button modal-feature" type="button" onClick={() => { onFeature(item); onClose(); }}>MAKE FEATURED <ArrowUpRight size={15} /></button>
          {item.demo && <div className="demo-note">This is a temporary sample model. Replace it with your original artwork when ready.</div>}
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const [models, setModels] = useState(MODELS);
  const [featured, setFeatured] = useState(MODELS[0]);
  const [activeFilter, setActiveFilter] = useState("All assets");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const visibleModels = useMemo(() => models.filter((item) => {
    const matchesFilter = activeFilter === "All assets" || item.category === activeFilter;
    const matchesQuery = (item.name + " " + item.category + " " + item.type).toLowerCase().includes(query.toLowerCase());
    return matchesFilter && matchesQuery;
  }), [models, activeFilter, query]);

  const openUpload = () => fileRef.current?.click();
  const handleUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".glb")) {
      window.alert("Please choose a .glb model file.");
      event.target.value = "";
      return;
    }
    const url = URL.createObjectURL(file);
    const name = file.name.replace(/\.glb$/i, "").replace(/[-_]+/g, " ");
    const newItem = {
      id: "upload-" + Date.now(),
      title: "YOUR WORK / " + String(models.length + 1).padStart(2, "0"),
      name: name || "Untitled Model",
      category: "Your work",
      type: "Uploaded 3D Model",
      year: String(new Date().getFullYear()),
      asset: url,
      scale: 1,
      position: [0, 0, 0],
      tint: "#74f4e7",
      description: "A locally uploaded GLB model. This preview remains available only in the current browser session.",
      demo: false
    };
    setModels((current) => [newItem, ...current]);
    setFeatured(newItem);
    setActiveFilter("All assets");
    setQuery("");
    event.target.value = "";
  };

  const featureModel = (item) => {
    setFeatured(item);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="site-shell">
      <div className="ambient ambient-a" /><div className="ambient ambient-b" />
      <header className="top-nav">
        <a className="brand" href="#top" aria-label="Saeid 3D Gallery home">
          <span className="brand-symbol"><span /><span /><span /></span>
          <span className="brand-copy">SAEID<span>®</span><small>3D GALLERY</small></span>
        </a>
        <nav className={mobileMenu ? "nav-links mobile-open" : "nav-links"}>
          <a href="#collection" onClick={() => setMobileMenu(false)}>COLLECTION <span>01</span></a>
          <a href="#studio" onClick={() => setMobileMenu(false)}>THE STUDIO <span>02</span></a>
          <a href="https://www.behance.net/amirsaeid" target="_blank" rel="noreferrer">BEHANCE <ArrowUpRight size={12} /></a>
        </nav>
        <div className="nav-right">
          <span className="availability"><i /> OPEN FOR CREATION</span>
          <button className="upload-nav" onClick={openUpload} type="button"><Plus size={15} /> ADD MODEL</button>
          <button className="mobile-toggle" onClick={() => setMobileMenu((value) => !value)} type="button" aria-label="Toggle menu"><Menu size={21} /></button>
        </div>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-copy">
            <div className="hero-kicker"><span className="kicker-line" /> A PERSONAL 3D UNIVERSE <span className="kicker-index">EST. 2026</span></div>
            <h1>REALITY,<br /><span>RENDERED</span><em>IN 3D.</em></h1>
            <p className="hero-description">Characters. Creatures. Worlds.<br />A living collection of digital forms, crafted to be explored from every angle.</p>
            <div className="hero-cta-row">
              <a className="primary-button" href="#collection">ENTER THE GALLERY <ArrowUpRight size={15} /></a>
              <div className="hero-scroll"><span className="scroll-icon"><ArrowDown size={14} /></span><span>SCROLL TO<br />EXPLORE</span></div>
            </div>
            <div className="hero-bottom-meta">
              <div><strong>{String(models.length).padStart(2, "0")}</strong><span>3D ASSETS</span></div>
              <div><strong>360°</strong><span>INTERACTIVE</span></div>
              <div><strong>REALTIME</strong><span>WEBGL / THREE.JS</span></div>
            </div>
          </div>

          <div className="hero-stage">
            <div className="stage-frame">
              <div className="stage-topline"><span><i className="live-dot" /> LIVE OBJECT VIEWPORT</span><span>NO. 001 <b> / </b> {featured.category.toUpperCase()}</span></div>
              <div className="scene-wrap">
                <HeroScene item={featured} />
                <div className="scene-crosshair crosshair-one" /><div className="scene-crosshair crosshair-two" />
                <div className="scene-caption"><div className="caption-orb" /><div><span>NOW EXHIBITING</span><strong>{featured.name}</strong></div></div>
                <div className="scene-hint"><Disc3 size={13} /> DRAG TO ORBIT <span>·</span> SCROLL TO ZOOM</div>
                <div className="scene-coordinate">X 00.71<br />Y 14.02<br />Z 03.26</div>
              </div>
              <div className="stage-footer"><span>FIG. 01 — {featured.title}</span><span>INTERACTIVE / GLTF <span className="stage-arrow">↗</span></span></div>
            </div>
            <div className="stage-index">GALLERY<br /><b>01</b><span> / 06</span></div>
            <div className="decorative-label">DIGITAL OBJECTS / VOL. 001</div>
          </div>
        </section>

        <div className="ticker" aria-hidden="true"><div className="ticker-track">CHARACTER DESIGN <b>✳</b> 3D WORLDS <b>✳</b> DIGITAL SCULPTURE <b>✳</b> GAME ASSETS <b>✳</b> CREATURE DESIGN <b>✳</b> CHARACTER DESIGN <b>✳</b> 3D WORLDS <b>✳</b> DIGITAL SCULPTURE <b>✳</b></div></div>

        <section className="collection-section" id="collection">
          <div className="section-heading">
            <div><div className="section-kicker">01 / THE ARCHIVE</div><h2>THE COLLECTION<span> .</span></h2></div>
            <p>Every model has a world of its own.<br />Pick one. Step inside. Look closer.</p>
          </div>
          <div className="collection-toolbar">
            <div className="filter-list">
              {FILTERS.map((filter) => <button key={filter} className={activeFilter === filter ? "filter-pill active" : "filter-pill"} onClick={() => setActiveFilter(filter)} type="button">{filter}<span>{filter === "All assets" ? String(models.length).padStart(2, "0") : String(models.filter((item) => item.category === filter).length).padStart(2, "0")}</span></button>)}
            </div>
            <label className="search-box"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="FIND AN OBJECT..." /><kbd>⌘ K</kbd></label>
          </div>
          {visibleModels.length ? <div className="asset-grid">{visibleModels.map((item, index) => <ModelCard key={item.id} item={item} index={index} onOpen={setSelected} onFeature={featureModel} />)}</div> : <div className="empty-results"><Search size={23} /><strong>NO OBJECT FOUND</strong><span>Try a different search or category.</span></div>}
          <div className="collection-bottom"><span>SHOWING {String(visibleModels.length).padStart(2, "0")} OF {String(models.length).padStart(2, "0")} OBJECTS</span><span>MORE WORLDS ARE TAKING SHAPE <Sparkles size={13} /></span></div>
        </section>

        <section className="upload-section" id="studio">
          <div className="upload-art"><div className="upload-ring ring-a" /><div className="upload-ring ring-b" /><div className="upload-cube"><Box size={45} strokeWidth={1} /></div><div className="upload-orbit-dot" /></div>
          <div className="upload-copy"><div className="section-kicker">02 / YOUR WORKSPACE</div><h2>MADE SOMETHING<br /><span>EXTRAORDINARY?</span></h2><p>Bring your next creation into the gallery. Drop in a GLB model and inspect it in a real-time 3D environment.</p><button className="primary-button" type="button" onClick={openUpload}><Upload size={15} /> IMPORT 3D MODEL <ArrowUpRight size={15} /></button><small>SUPPORTED FORMAT / .GLB · LOCAL PREVIEW ONLY</small></div>
        </section>

        <footer className="site-footer">
          <div className="footer-brand"><span className="brand-symbol"><span /><span /><span /></span><span>SAEID 3D GALLERY</span></div>
          <div className="footer-credit">AN EXPERIMENT IN DIGITAL WORLDS<br /><strong>AMIR SAEID DEHGHAN</strong></div>
          <div className="footer-links"><a href="https://github.com/saaeiddev/Saeid-3D-Gallery-" target="_blank" rel="noreferrer"><Github size={15} /> SOURCE</a><a href="https://www.behance.net/amirsaeid" target="_blank" rel="noreferrer">BEHANCE <ExternalLink size={13} /></a><span>© {new Date().getFullYear()}</span></div>
        </footer>
      </main>

      <input ref={fileRef} type="file" accept=".glb,model/gltf-binary" hidden onChange={handleUpload} />
      {uploading && <div className="upload-progress"><LoaderCircle size={16} /> PREPARING ASSET…</div>}
      <DetailModal item={selected} onClose={() => setSelected(null)} onFeature={featureModel} />
    </div>
  );
}
