import { useEffect, useRef, useState } from "react";
import { ZoomIn, ArrowLeft, ArrowRight, X, Ruler, Share2 } from "lucide-react";

export function GalleryTools({ p, image, view, option }) {
  const modal = useRef(null),
    touch = useRef(null);
  const [zoom, setZoom] = useState(false),
    [feedback, setFeedback] = useState("");
  function move(by) {
    setZoom(false);
    view((image + by + p.images.length) % p.images.length);
  }
  async function share() {
    const link = new URL(window.location.href);
    if (p.variants.length) link.searchParams.set("option", option.id);
    try {
      if (navigator.share)
        await navigator.share({ title: p.name, url: link.href });
      else {
        await navigator.clipboard.writeText(link.href);
        setFeedback("Link copied");
      }
    } catch (err) {
      if (err.name !== "AbortError") setFeedback("Copy link: " + link.href);
    }
  }
  return (
    <>
      <div className="at-tools">
        {p.images.length > 0 && (
          <button
            aria-label="Enlarge photo"
            onClick={() => modal.current.showModal()}
          >
            <ZoomIn />
          </button>
        )}
        <button aria-label="Share product" onClick={share}>
          <Share2 />
        </button>
        {feedback && (
          <button role="status" onClick={() => setFeedback("")}>
            {feedback}
          </button>
        )}
      </div>
      <dialog
        className="at-lightbox"
        aria-label={p.name + " photos"}
        ref={modal}
        onClose={() => setZoom(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        <div className="at-turn">
          <button
            aria-label="Close photos"
            onClick={() => modal.current.close()}
          >
            <X />
          </button>
          {p.images.length > 1 && (
            <>
              <button aria-label="Previous photo" onClick={() => move(-1)}>
                <ArrowLeft />
              </button>
              <span>
                {image + 1} / {p.images.length}
              </span>
              <button aria-label="Next photo" onClick={() => move(1)}>
                <ArrowRight />
              </button>
            </>
          )}
        </div>
        <div
          className="at-canvas"
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - touch.current;
            if (!zoom && Math.abs(dx) > 60) move(dx > 0 ? -1 : 1);
          }}
        >
          <button
            aria-label={zoom ? "Fit photo" : "Zoom in"}
            aria-pressed={zoom}
            onClick={() => setZoom(!zoom)}
          >
            {p.images.length > 0 && (
              <img alt={p.name} src={p.images[image] || p.images[0]} />
            )}
          </button>
        </div>
      </dialog>
    </>
  );
}

export function FitGuide({ a }) {
  const [inch, convert] = useState(false);
  const rows = (a.chart || []).filter((r) => r.size?.trim());
  const measures = ["Chest", "Waist", "Hips"].filter((k) =>
    rows.some((r) => Number(r[k]) > 0),
  );
  return (
    <div className="at-guide">
      <p>
        {a.fit ||
          "Measure over light clothing. Keep the tape level and relaxed. If you’re between sizes, ask us for the garment measurements."}
      </p>
      {rows.length > 0 && measures.length > 0 && (
        <>
          <div className="at-row">
            <Ruler /> Body measurements{" "}
            <button className="at-under" onClick={() => convert(!inch)}>
              Show {inch ? "cm" : "inches"}
            </button>
          </div>
          <table>
            <thead>
              <tr>
                <th>Size</th>
                {measures.map((k) => (
                  <th key={k}>
                    {k} ({inch ? "in" : "cm"})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <th scope="row">{r.size}</th>
                  {measures.map((k) => (
                    <td key={k}>
                      {Number(r[k]) > 0
                        ? inch
                          ? (Number(r[k]) / 2.54).toFixed(1)
                          : r[k]
                        : "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <dl>
        {[
          ["Chest", "Around the fullest part of your chest."],
          ["Waist", "Around your natural waist, just above the navel."],
          ["Hips", "Around the widest part of your hips, feet together."],
        ].map(([name, text]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Recent({ shop, selected, products, url }) {
  const [ids, set] = useState([]);
  const key = "atelier:recent:" + shop.id;
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) || "[]");
      if (!Array.isArray(saved)) return;
      set(saved);
      if (selected)
        sessionStorage.setItem(
          key,
          JSON.stringify(
            [selected.id, ...saved.filter((id) => id !== selected.id)].slice(
              0,
              8,
            ),
          ),
        );
    } catch {}
  }, [key, selected?.id]);
  const list = ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p) => p && p.id !== selected?.id);
  if (!list.length) return null;
  return (
    <section className="at-wrap at-history">
      <div className="at-row">
        <h2>Recently viewed</h2>
        <button
          className="at-under"
          onClick={() => {
            set([]);
            try {
              sessionStorage.removeItem(key);
            } catch {}
          }}
        >
          Clear history
        </button>
      </div>
      <div>
        {list.map((p) => (
          <a key={p.id} href={url("products/" + encodeURIComponent(p.slug))}>
            {p.images[0] && <img loading="lazy" src={p.images[0]} alt="" />}
            {p.name}
          </a>
        ))}
      </div>
    </section>
  );
}
