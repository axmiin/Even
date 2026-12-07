"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./MenuView.module.css";
import type { Category, PublicRestaurant } from "@/lib/types";

function formatPrice(price: number) {
  return Number.isInteger(Number(price))
    ? String(price)
    : Number(price).toFixed(2);
}

export default function MenuView({
  restaurant,
  categories: allCategories,
}: {
  restaurant: PublicRestaurant;
  categories: Category[];
}) {
  // Customers don't need to see empty sections.
  const categories = useMemo(
    () => allCategories.filter((c) => c.menu_items.length > 0),
    [allCategories]
  );
  const [activeId, setActiveId] = useState(categories[0]?.id ?? "");
  const headerRef = useRef<HTMLElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  // After a tap, ignore scroll-driven updates until the smooth scroll settles
  // so the tapped category stays selected, even if it was already on screen.
  const tapLock = useRef(false);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Track which category is under the sticky header as the page scrolls.
  // At the very bottom, the last category wins even if it's too short to
  // reach the top of the screen.
  useEffect(() => {
    let frame = 0;

    function update() {
      frame = 0;
      const headerBottom = headerRef.current?.getBoundingClientRect().bottom ?? 0;
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;

      let current = categories[0]?.id ?? "";
      if (atBottom && categories.length) {
        current = categories[categories.length - 1].id;
      } else {
        for (const cat of categories) {
          const el = sectionRefs.current[cat.id];
          if (el && el.getBoundingClientRect().top <= headerBottom + 24) {
            current = cat.id;
          }
        }
      }
      setActiveId(current);
    }

    function onScroll() {
      if (tapLock.current) {
        clearTimeout(tapTimer.current);
        tapTimer.current = setTimeout(() => (tapLock.current = false), 150);
        return;
      }
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [categories]);

  // Slide the category bar sideways so the active chip stays in view.
  // Scrolls only the bar itself, never the page.
  useEffect(() => {
    const nav = navRef.current;
    const chip = chipRefs.current[activeId];
    if (!nav || !chip) return;
    const target = chip.offsetLeft - (nav.clientWidth - chip.offsetWidth) / 2;
    nav.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [activeId]);

  function scrollTo(id: string) {
    setActiveId(id);
    tapLock.current = true;
    clearTimeout(tapTimer.current);
    // Fallback in case the page can't scroll any further (nothing to wait for).
    tapTimer.current = setTimeout(() => (tapLock.current = false), 700);
    sectionRefs.current[id]?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  return (
    <div className={styles.page}>
      <header className={styles.top} ref={headerRef}>
        <div className={styles.brand}>
          {restaurant.logo_url ? (
            <img src={restaurant.logo_url} alt="" className={styles.logo} />
          ) : (
            <div className={styles.logoFallback} aria-hidden="true">
              {restaurant.name.charAt(0).toUpperCase()}
            </div>
          )}
          <h1>{restaurant.name}</h1>
        </div>

        {categories.length > 1 && (
          <nav className={styles.cats} aria-label="Menu categories" ref={navRef}>
            {categories.map((cat) => (
              <button
                key={cat.id}
                ref={(el) => {
                  chipRefs.current[cat.id] = el;
                }}
                aria-current={activeId === cat.id}
                onClick={() => scrollTo(cat.id)}
              >
                {cat.name}
              </button>
            ))}
          </nav>
        )}
        {categories.length <= 1 && <div style={{ height: 18 }} />}
      </header>

      <main>
        {categories.length === 0 && (
          <div className={styles.empty}>The menu is being prepared. Check back soon.</div>
        )}

        {categories.map((cat) => (
          <section
            key={cat.id}
            id={cat.id}
            className={styles.catSection}
            ref={(el) => {
              sectionRefs.current[cat.id] = el;
            }}
          >
            {cat.image_url && (
              <img
                src={cat.image_url}
                alt=""
                loading="lazy"
                className={styles.catImage}
              />
            )}
            <div className={styles.catHead}>
              <h2>{cat.name}</h2>
              <span className={styles.catCount}>
                {cat.menu_items.length} item{cat.menu_items.length === 1 ? "" : "s"}
              </span>
            </div>

            <div className={styles.items}>
            {cat.menu_items.map((item) => (
              <div key={item.id} className={styles.item}>
                <div>
                  <div className={styles.name}>{item.name}</div>
                  {item.description && (
                    <div className={styles.desc}>{item.description}</div>
                  )}
                </div>
                <div className={styles.price}>{formatPrice(item.price)}</div>
              </div>
            ))}
            </div>
          </section>
        ))}
      </main>

      <footer className={styles.footer}>
        <span>All prices in {restaurant.currency}</span>
        <span>
          Menu by <strong>Even</strong>
        </span>
      </footer>
    </div>
  );
}
