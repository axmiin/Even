import { getPublicRestaurant } from "@/lib/public-menu";
import { getPublicMenuUrl } from "@/lib/public-url";
import styles from "./marketing.module.css";

export const dynamic = "force-dynamic";

export default async function MarketingHome() {
  const demo = await getPublicRestaurant("huvan-cafe");
  const demoUrl =
    demo && demo.status !== "disabled"
      ? await getPublicMenuUrl("huvan-cafe")
      : null;

  return (
    <div className={styles.page}>
      <nav className={styles.nav}>
        <span className={styles.brand}>Even</span>
        <div className={styles.navLinks}>
          <a href="/login">Log in</a>
          <a href="/signup" className={styles.navCta}>
            Start free trial
          </a>
        </div>
      </nav>

      <section className={styles.hero}>
        <div className={styles.eyebrow}>Digital menus, made simple</div>
        <h1>A menu your customers actually enjoy browsing.</h1>
        <p>
          Give your restaurant a clean, fast digital menu on its own address.
          Edit items and prices yourself, swap a category photo in seconds,
          and skip the app downloads and clunky PDFs entirely.
        </p>
        <div className={styles.ctaRow}>
          <a href="/signup" className={styles.primaryCta}>
            Start your free trial
          </a>
          <a href="/login" className={styles.secondaryCta}>
            Log in
          </a>
        </div>
        <div className={styles.trialNote}>
          30 days free. No card required to get started.
        </div>
      </section>

      {demoUrl && (
        <div className={styles.exampleWrap}>
          <div className={styles.exampleCard}>
            <div>
              <div className={styles.exampleLabel}>See it in action</div>
              <div className={styles.exampleName}>{demo!.name}</div>
            </div>
            <a
              href={demoUrl}
              target="_blank"
              rel="noreferrer"
              className={styles.exampleLink}
            >
              View live menu &rarr;
            </a>
          </div>
        </div>
      )}

      <section className={styles.features}>
        <div className={styles.feature}>
          <div className={styles.featureMark}>①</div>
          <h3>Your own address</h3>
          <p>
            Every restaurant gets its own simple web address customers can
            bookmark or scan from a table card — no shared app, no login
            required to browse.
          </p>
        </div>
        <div className={styles.feature}>
          <div className={styles.featureMark}>②</div>
          <h3>Edit it yourself</h3>
          <p>
            Rename a dish, change a price, or swap a category photo in
            seconds. Update your whole menu at once with a spreadsheet, if
            that's easier.
          </p>
        </div>
        <div className={styles.feature}>
          <div className={styles.featureMark}>③</div>
          <h3>Built for customers</h3>
          <p>
            A fast, uncluttered menu that works on any phone, in light or
            dark mode, with categories customers can jump straight to.
          </p>
        </div>
      </section>

      <section className={styles.steps}>
        <h2 className={styles.stepsTitle}>Up and running in minutes</h2>
        <div className={styles.step}>
          <div className={styles.stepNum}>1</div>
          <div className={styles.stepBody}>
            <h4>Create your account</h4>
            <p>Pick your restaurant's address and start your free trial.</p>
          </div>
        </div>
        <div className={styles.step}>
          <div className={styles.stepNum}>2</div>
          <div className={styles.stepBody}>
            <h4>Add your menu</h4>
            <p>
              Add categories and items by hand, or upload a spreadsheet to
              fill in everything at once.
            </p>
          </div>
        </div>
        <div className={styles.step}>
          <div className={styles.stepNum}>3</div>
          <div className={styles.stepBody}>
            <h4>Share your menu</h4>
            <p>
              Share the link or print it on a table card — customers see it
              instantly, no app required.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.finalCta}>
        <h2>Ready to simplify your menu?</h2>
        <p>Start your 30-day free trial today.</p>
        <a href="/signup" className={styles.primaryCta}>
          Start free trial
        </a>
      </section>

      <footer className={styles.footer}>
        © {new Date().getFullYear()} Even — digital menus for restaurants.
      </footer>
    </div>
  );
}
