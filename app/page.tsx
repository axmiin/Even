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
    ],
  },
];

// Sample restaurants (there is no public listing endpoint); all link to the live demo.
const FEATURED = [
  { name: "Huvan Café", desc: "Coffee & breakfast", initial: "H" },
  { name: "Olive & Fig", desc: "Mediterranean", initial: "O" },
  { name: "Ramen Ya", desc: "Japanese noodles", initial: "R" },
  { name: "Sunday Bakery", desc: "Pastries & bread", initial: "S" },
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

      <div className={styles.heroWrap}>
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
        <div className={styles.heroVisual} aria-hidden="true">
          <div className={styles.phone}>
            <div className={styles.phoneScreen}>
              <span className={styles.island} />
              <div className={styles.status}>
                <span>9:41</span>
                <span className={styles.statusIcons}>
                  <svg width="15" height="10" viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx="0.8" /><rect x="4.7" y="5" width="3" height="6" rx="0.8" /><rect x="9.4" y="2.5" width="3" height="8.5" rx="0.8" /><rect x="14" y="0" width="3" height="11" rx="0.8" /></svg>
                  <svg width="14" height="10" viewBox="0 0 16 11" fill="currentColor"><path d="M8 2.2c2.2 0 4.2.9 5.7 2.3l1-1.1A10.1 10.1 0 0 0 8 .7 10.1 10.1 0 0 0 1.3 3.4l1 1.1A8.3 8.3 0 0 1 8 2.2Zm0 3.4c1.3 0 2.5.5 3.4 1.3l1-1.1A6.9 6.9 0 0 0 8 4.1c-1.8 0-3.5.7-4.4 1.8l1 1.1c.9-.9 2.1-1.4 3.4-1.4Zm0 3.3c-.6 0-1.1.2-1.5.6L8 11l1.5-1.5c-.4-.4-.9-.6-1.5-.6Z" /></svg>
                  <svg width="23" height="11" viewBox="0 0 26 12" fill="none"><rect x="0.5" y="0.5" width="22" height="11" rx="3.2" stroke="currentColor" opacity="0.4" /><rect x="2" y="2" width="19" height="8" rx="2" fill="currentColor" /><path d="M24 4v4c.8-.3 1.4-1.1 1.4-2S24.800 4.300 24 4Z" fill="currentColor" opacity="0.45" /></svg>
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
      </div>


      <section className={styles.featured}>
        <div className={styles.featHead}>
          <h2>Top menus on Even</h2>
          <span>Sample restaurants</span>
        </div>
        <div className={styles.featGrid}>
          {FEATURED.map((r) => (
            <article key={r.name} className={styles.featCard}>
              <div className={styles.featTop}>
                <span className={styles.featLogo}>{r.initial}</span>
                <div>
                  <div className={styles.featName}>{r.name}</div>
                  <div className={styles.featDesc}>{r.desc}</div>
                </div>
              </div>
              <a
                href={demoUrl ?? "/signup"}
                target={demoUrl ? "_blank" : undefined}
                rel="noreferrer"
                className={styles.featLink}
              >
                View menu &rarr;
              </a>
            </article>
          ))}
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
        <article className={styles.addressCard}>
          <div className={styles.addressArt} aria-hidden="true">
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
          <div className={styles.addressText}>
            <h3>Your own address</h3>
            <p>
              Every restaurant gets its own web address that customers can
              bookmark, or scan from a table card. No login needed to browse.
            </p>
          </div>
        </article>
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
