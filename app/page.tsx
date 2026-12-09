import ThemeToggle from "@/app/components/ThemeToggle";
import { getPublicRestaurant } from "@/lib/public-menu";
import { getPublicMenuUrl } from "@/lib/public-url";
import qrcode from "qrcode-generator";
import Logo from "./components/Logo";
import styles from "./marketing.module.css";

export const dynamic = "force-dynamic";

const PREVIEW = [
  {
    name: "Coffee",
    items: [
      { name: "Flat White", desc: "Double shot, steamed milk", price: "45" },
      { name: "Iced Latte", desc: "Espresso over cold milk", price: "50" },
      { name: "Cold Brew", desc: "Steeped 18 hours", price: "55" },
    ],
  },
  {
    name: "Breakfast",
    items: [
      { name: "Avocado Toast", desc: "Sourdough, chilli, lime", price: "95" },
      { name: "Granola Bowl", desc: "Yoghurt, honey, seasonal fruit", price: "80" },
    ],
  },
];

const QR_URL = "https://huvan-cafe.even.menu";

const HERO_PHOTOS = [
  "/hero/noodles.webp",
  "/hero/plates.webp",
  "/hero/pasta.webp",
];

export default async function MarketingHome() {
  const demo = await getPublicRestaurant("huvan-cafe");
  const demoUrl =
    demo && demo.status !== "disabled"
      ? await getPublicMenuUrl("huvan-cafe")
      : null;

  return (
    <div className={styles.page}>
      <header className={styles.navWrap}>
        <nav className={styles.nav}>
          <Logo />
          <div className={styles.navLinks}>
            <ThemeToggle />
            <a href="/login" className="btn btn-ghost btn-sm">
              Log in
            </a>
            <a href="/signup" className="btn btn-primary btn-sm">
              Start free trial
            </a>
          </div>
        </nav>
      </header>

      <section className={styles.heroBanner}>
        <div className={styles.heroPhotos} aria-hidden="true">
          {HERO_PHOTOS.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={src}
              alt=""
              width={640}
              height={480}
              loading={i === 0 ? "eager" : "lazy"}
              className={styles.heroPhoto}
              style={{ animationDelay: `${i * 5}s` }}
            />
          ))}
        </div>
        <div className={styles.heroShade} />
        <div className={styles.heroText}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowDot} /> Digital menus for restaurants &amp; cafés
          </div>
        </div>
      </section>

      <section className={`${styles.heroText} ${styles.intro}`}>
          <h1>A menu your customers actually enjoy browsing.</h1>
          <p>
            Give your restaurant a fast, clean digital menu on its own web
            address. Update dishes and prices yourself in seconds. No app
            downloads, no clunky PDFs.
          </p>
          <div className={styles.ctaRow}>
            <a href="/signup" className="btn btn-primary btn-lg">
              Start your free trial
            </a>
            {demoUrl ? (
              <a
                href={demoUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-lg"
              >
                See a live menu &rarr;
              </a>
            ) : (
              <a href="/login" className="btn btn-lg">
                Log in
              </a>
            )}
          </div>
          <ul className={styles.trialNote}>
            <li>30 days free</li>
            <li>No card required</li>
            <li>Set up in minutes</li>
          </ul>
      </section>

      <section className={styles.hero}>
        <div className={styles.heroVisual} aria-hidden="true">
          <div className={styles.phone}>
            <span className={`${styles.btnSide} ${styles.btnAction}`} />
            <span className={`${styles.btnSide} ${styles.btnVolUp}`} />
            <span className={`${styles.btnSide} ${styles.btnVolDn}`} />
            <span className={`${styles.btnSide} ${styles.btnPower}`} />
            <div className={styles.phoneScreen}>
              <span className={styles.island} />
              <div className={styles.status}>
                <span>9:41</span>
                <span className={styles.statusIcons}>
                  <i /><i /><i />
                </span>
              </div>
              <div className={styles.pHead}>
                <div className={styles.pBrand}>
                  <span className={styles.pLogo}>H</span>
                  <span>Huvan Café</span>
                </div>
                <div className={styles.pChips}>
                  <span className={styles.pChipActive}>Coffee</span>
                  <span>Breakfast</span>
                  <span>Desserts</span>
                </div>
              </div>
              <div className={styles.pBanner}>
                {HERO_PHOTOS.map((src, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={src}
                    src={src}
                    alt=""
                    width={640}
                    height={480}
                    loading={i === 0 ? "eager" : "lazy"}
                    className={styles.pPhoto}
                    style={{ animationDelay: `${i * 5}s` }}
                  />
                ))}
              </div>
              {PREVIEW.map((cat) => (
                <div key={cat.name} className={styles.pSection}>
                  <div className={styles.pCat}>{cat.name}</div>
                  {cat.items.map((it) => (
                    <div key={it.name} className={styles.pItem}>
                      <div className={styles.pText}>
                        <div className={styles.pName}>{it.name}</div>
                        <div className={styles.pDesc}>{it.desc}</div>
                      </div>
                      <div className={styles.pPrice}>{it.price}</div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2>Everything a menu needs. Nothing it doesn&apos;t.</h2>
          <p>Built for busy owners and hungry customers alike.</p>
        </div>
        <div className={styles.bento} aria-label="Features">
          <article className={`${styles.card} ${styles.cardWide}`}>
            <div className={`${styles.art} ${styles.artLink}`} aria-hidden="true">
              <div className={styles.browser}>
                <div className={styles.browserBar}>
                  <i /><i /><i />
                  <span className={styles.url}>huvan-cafe.even.menu</span>
                </div>
                <div className={styles.browserBody}>
                  <span className={styles.skel} style={{ width: "40%" }} />
                  <span className={styles.skel} style={{ width: "70%" }} />
                  <span className={styles.skel} style={{ width: "55%" }} />
                </div>
              </div>
              <div className={styles.qrCard}>
                <Qr size={72} />
                <span>Table 4</span>
              </div>
            </div>
            <h3>Your own address</h3>
            <p>
              Every restaurant gets its own web address that customers can
              bookmark, or scan from a table card. No login needed to browse.
            </p>
          </article>

          <article className={styles.card}>
            <div className={`${styles.art} ${styles.artEdit}`} aria-hidden="true">
              <div className={styles.editRow}>
                <span>Flat White</span>
                <span className={styles.editInput}>48</span>
              </div>
              <div className={styles.editRow}>
                <span>Iced Latte</span>
                <span>50</span>
              </div>
              <div className={styles.csv}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v4h16v-4" /></svg>
                menu.csv
              </div>
            </div>
            <h3>Edit it yourself</h3>
            <p>
              Rename a dish, change a price or swap a category photo in
              seconds. Or update the whole menu at once with a spreadsheet.
            </p>
          </article>

          <article className={`${styles.card} ${styles.cardFull}`}>
            <div className={`${styles.art} ${styles.artPhones}`} aria-hidden="true">
              <MiniPhone dark={false} />
              <MiniPhone dark />
              <div className={styles.jump}>
                <span className={styles.jumpActive}>Coffee</span>
                <span>Breakfast</span>
                <span>Desserts</span>
              </div>
            </div>
            <div className={styles.cardText}>
              <h3>Made for phones</h3>
              <p>
                A fast, uncluttered menu that works on any phone, in light or
                dark mode, with categories customers can jump straight to.
              </p>
            </div>
          </article>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2>Up and running in minutes</h2>
        </div>
        <ol className={styles.steps}>
          <li className={styles.step}>
            <div className={styles.stepArt} aria-hidden="true">
              <div className={styles.field}>
                <small>Restaurant address</small>
                <div className={styles.fieldInput}>
                  huvan-cafe<em>.even.menu</em>
                </div>
              </div>
              <div className={styles.fakeBtn}>Start free trial</div>
            </div>
            <span className={styles.stepNum}>1</span>
            <h3>Create your account</h3>
            <p>Pick your restaurant&apos;s address and start your free trial.</p>
          </li>
          <li className={styles.step}>
            <div className={styles.stepArt} aria-hidden="true">
              <div className={styles.editRow}>
                <span>Coffee</span>
                <span className={styles.pill}>3 items</span>
              </div>
              <div className={styles.editRow}>
                <span>Breakfast</span>
                <span className={styles.pill}>2 items</span>
              </div>
              <div className={styles.addRow}>+ Add item</div>
            </div>
            <span className={styles.stepNum}>2</span>
            <h3>Add your menu</h3>
            <p>
              Add categories and items by hand, or upload a spreadsheet to
              fill in everything at once.
            </p>
          </li>
          <li className={styles.step}>
            <div className={`${styles.stepArt} ${styles.stepShare}`} aria-hidden="true">
              <Qr size={64} />
              <div className={styles.copied}>
                <span>huvan-cafe.even.menu</span>
                <b>Copy</b>
              </div>
            </div>
            <span className={styles.stepNum}>3</span>
            <h3>Share it</h3>
            <p>
              Share the link or print it on a table card. Customers see
              changes instantly.
            </p>
          </li>
        </ol>
      </section>
      <section className={styles.finalCta}>
        <h2>Ready to simplify your menu?</h2>
        <p>Start your 30-day free trial today. No card required.</p>
        <a href="/signup" className="btn btn-lg">
          Start free trial
        </a>
      </section>

      <footer className={styles.footer}>
        <Logo />
        <span>
          © {new Date().getFullYear()} Even. Digital menus for restaurants.
        </span>
      </footer>
    </div>
  );
}

function Qr({ size = 44 }: { size?: number }) {
  const qr = qrcode(0, "M");
  qr.addData(QR_URL);
  qr.make();
  const n = qr.getModuleCount();
  let d = "";
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      if (qr.isDark(r, c)) d += `M${c + 2} ${r + 2}h1v1h-1z`;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${n + 4} ${n + 4}`}
      className={styles.qr}
      role="img"
      aria-label={`QR code for ${QR_URL}`}
      shapeRendering="crispEdges"
    >
      <rect width={n + 4} height={n + 4} fill="#fff" />
      <path d={d} fill="#000" />
    </svg>
  );
}

function MiniPhone({ dark }: { dark: boolean }) {
  return (
    <div className={`${styles.mini} ${dark ? styles.miniDark : ""}`}>
      <b>Huvan Café</b>
      {[["Flat White", "45"], ["Iced Latte", "50"], ["Cold Brew", "55"]].map(([n, p]) => (
        <div key={n} className={styles.miniRow}>
          <span>{n}</span>
          <span>{p}</span>
        </div>
      ))}
    </div>
  );
}
