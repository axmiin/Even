import ThemeToggle from "@/app/components/ThemeToggle";
import { getPublicRestaurant } from "@/lib/public-menu";
import { getPublicMenuUrl } from "@/lib/public-url";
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

      <section className={styles.hero}>
        <div className={styles.heroText}>
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowDot} /> Digital menus for restaurants &amp; cafés
          </div>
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
        </div>

        <div className={styles.heroVisual} aria-hidden="true">
          <div className={styles.phone}>
            <div className={styles.phoneScreen}>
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
                      <div>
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
        <div className={styles.features}>
          <Feature
            title="Your own address"
            icon={
              <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-9-9h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
            }
          >
            Every restaurant gets its own web address that customers can
            bookmark, or scan from a table card. No login needed to browse.
          </Feature>
          <Feature
            title="Edit it yourself"
            icon={<path d="M4 20h4L19 9l-4-4L4 16v4Zm9-13 4 4" />}
          >
            Rename a dish, change a price or swap a category photo in
            seconds. Or update the whole menu at once with a spreadsheet.
          </Feature>
          <Feature
            title="Made for phones"
            icon={
              <path d="M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm3 15h2" />
            }
          >
            A fast, uncluttered menu that works on any phone, in light or
            dark mode, with categories customers can jump straight to.
          </Feature>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2>Up and running in minutes</h2>
        </div>
        <ol className={styles.steps}>
          <li>
            <span className={styles.stepNum}>1</span>
            <h3>Create your account</h3>
            <p>Pick your restaurant&apos;s address and start your free trial.</p>
          </li>
          <li>
            <span className={styles.stepNum}>2</span>
            <h3>Add your menu</h3>
            <p>
              Add categories and items by hand, or upload a spreadsheet to
              fill in everything at once.
            </p>
          </li>
          <li>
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

function Feature({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className={styles.feature}>
      <div className={styles.featureIcon}>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {icon}
        </svg>
      </div>
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}
