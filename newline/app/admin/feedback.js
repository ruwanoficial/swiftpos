import { useEffect, useState } from "react";
export default function Feedback({ token }) {
  const [rows, list] = useState(null),
    [busy, wait] = useState(false),
    [error, warn] = useState("");
  useEffect(() => {
    fetch("/api/feedback")
      .then((r) => r.json())
      .then(list)
      .catch(() => warn("Could not load reviews."));
  }, []);
  async function change(e, id) {
    e.preventDefault();
    if (id && !confirm("Remove this published review?")) return;
    const form = e.currentTarget;
    const data = id ? null : Object.fromEntries(new FormData(form));
    wait(true);
    warn("");
    try {
      const response = await fetch("/api/feedback" + (id ? "?id=" + id : ""), {
        method: id ? "DELETE" : "POST",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: data
          ? JSON.stringify({ ...data, rating: Number(data.rating) || null })
          : undefined,
      });
      if (!response.ok) throw Error();
      if (id) list(rows.filter((r) => r.id !== id));
      else {
        list([await response.json(), ...rows]);
        form.reset();
      }
    } catch {
      warn("Could not save this change. Check the review and try again.");
    } finally {
      wait(false);
    }
  }
  return (
    <details className="manager">
      <summary>Homepage reviews ({rows?.length || 0})</summary>
      <form onSubmit={(e) => change(e)}>
        <label>
          Public display name
          <input required name="name" maxLength={70} />
        </label>
        <label>
          Customer’s words
          <textarea required name="quote" rows={4} maxLength={800} />
        </label>
        <label>
          Rating
          <select name="rating">
            <option value="">No rating supplied</option>
            {[5, 4, 3, 2, 1].map((n) => (
              <option value={n} key={n}>
                {n} / 5
              </option>
            ))}
          </select>
        </label>
        <label className="agree">
          <input required type="checkbox" name="permission" />I have permission
          to publish this feedback.
        </label>
        <button className="primary" disabled={!rows || busy}>
          Publish review
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      {rows?.map((r) => (
        <article key={r.id}>
          <strong>
            {r.name} {r.rating && r.rating + " / 5"}
          </strong>
          <p>{r.quote}</p>
          <button
            className="link"
            disabled={busy}
            onClick={(e) => change(e, r.id)}
          >
            Remove review
          </button>
        </article>
      ))}
    </details>
  );
}
