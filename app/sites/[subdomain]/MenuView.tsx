"use client";

import { useEffect, useRef, useState } from "react";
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
  const categories = allCategories.filter((c) => c.menu_items.length > 0);
  const [activeId, setActiveId] = useState(categories[0]?.id ?? "");
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-130px 0px -65% 0px", threshold: 0 }
    );

    Object.values(sectionRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [categories]);

  // Keep the active category chip visible in the horizontal strip.
  useEffect(() => {
    chipRefs.current[activeId]?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }, [activeId]);

  function scrollTo(id: string) {
    sectionRefs.current[id]?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  return (
    <div className={styles.page}>
      <header className={styles.top}>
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
          <nav className={styles.cats} aria-label="Menu categories">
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
