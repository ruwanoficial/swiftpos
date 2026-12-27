import { useEffect, useRef, useState } from "react";
import { Play, Pause } from "lucide-react";
export function Rotate({ items, delay, children, className }) {
  const [index, set] = useState(0),
    [paused, pause] = useState(false),
    [hover, hold] = useState(false),
    [hidden, hide] = useState(false);
  const start = useRef(null);
  useEffect(() => {
    const visibility = () => hide(document.hidden);
    document.addEventListener("visibilitychange", visibility);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) pause(true);
    const stop = () => pause(motion.matches);
    motion.addEventListener("change", stop);
    return () => {
      motion.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    if (items.length < 2 || paused || hover || hidden) return;
    const timer = setInterval(() => {
      if (!document.hidden) set((n) => (n + 1) % items.length);
    }, delay);
    return () => clearInterval(timer);
  }, [paused, hover, hidden, items.length, delay, index]);
  function move(n) {
    set((n + items.length) % items.length);
    pause(true);
  }
  return (
    <div
      className={className}
      data-running={!paused && !hover && !hidden && items.length > 1}
      style={{ "--interval": delay + "ms" }}
      onMouseEnter={() => hold(true)}
      onMouseLeave={() => hold(false)}
      onFocus={(e) => {
        if (e.target.tagName === "A") pause(true);
      }}
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - start.current;
        if (Math.abs(dx) > 60) move(index - Math.sign(dx));
      }}
    >
      {children(items[index % items.length], index % items.length, move)}
      {items.length > 1 && (
        <span
          key={index + "-" + hover + "-" + paused + "-" + hidden}
          aria-hidden="true"
          className="cycle-progress"
        />
      )}
      <button
        hidden={items.length < 2}
        className="motion"
        aria-label={(paused ? "Play " : "Pause ") + className}
        onClick={() => pause(!paused)}
      >
        {paused ? <Play /> : <Pause />}
      </button>
    </div>
  );
}
export function Reveal() {
  useEffect(() => {
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !window.IntersectionObserver
    )
      return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) {
            target.classList.add("arrived");
            observer.unobserve(target);
          }
        }),
      { rootMargin: "0px 0px 50px" },
    );
    document
      .querySelectorAll(
        ".nl :is(.store>.group,.story,.office,.feedback,.reading section,.promos,.guidance)",
      )
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return null;
}
