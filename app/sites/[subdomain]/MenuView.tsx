"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./MenuView.module.css";
import type { Category, PublicRestaurant } from "@/lib/types";

export default function MenuView({
  restaurant,
  categories,
}: {
  restaurant: PublicRestaurant;
  categories: Category[];
}) {
  const [activeId, setActiveId] = useState(categories[0]?.id ?? "");
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-100px 0px -70% 0px", threshold: 0 }
    );

    Object.values(sectionRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [categories]);

  function scrollTo(id: string) {
    sectionRefs.current[id]?.scrollIntoView({ block: "start" });
  }

  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <div className={styles.brand}>
          <div className={styles.brandIdentity}>
            {restaurant.logo_url && (
              <img
                src={restaurant.logo_url}
                alt=""
                className={styles.logo}
              />
            )}
            <h1>{restaurant.name}</h1>
          </div>
          <div className={styles.locale}>{restaurant.currency}</div>
        </div>

        <nav className={styles.cats} aria-label="Menu categories">
          {categories.map((cat) => (
            <button
              key={cat.id}
              aria-current={activeId === cat.id}
              onClick={() => scrollTo(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </nav>
      </header>

      <main>
        {categories.map((cat) => (
          <section
            key={cat.id}
            id={cat.id}
            className={styles.catSection}
            ref={(el) => {
              sectionRefs.current[cat.id] = el;
            }}
          >
            <div className={styles.catHead}>
              <h2>{cat.name}</h2>
            </div>

            {cat.menu_items.map((item) => (
              <div key={item.id} className={styles.item}>
                <div>
                  <div className={styles.name}>{item.name}</div>
                  {item.description && (
                    <div className={styles.desc}>{item.description}</div>
                  )}
                </div>
                <div className={styles.price}>{item.price}</div>
              </div>
            ))}
          </section>
        ))}
      </main>

      <footer className={styles.footer}>
        Prices in {restaurant.currency}
      </footer>
    </div>
  );
}
