
import Link from "next/link";
import "./globals.css";

export default function AboutPage() {
  return (
    <main className="about-page">

      {/* NAVBAR */}
      <header className="navbar">
        <Link href="/" className="logo">
          VELORA<span>.</span>
        </Link>

        <nav className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/shop">Shop All</Link>
          <Link href="/about" className="nav-active">
            About
          </Link>
          <Link href="/contact">Contact</Link>
        </nav>

        <div className="nav-actions">
          <Link href="/account">Account</Link>
          <Link href="/cart">Bag</Link>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="about-hero">
        <div className="about-hero-content">
          <span className="about-eyebrow">
            GET TO KNOW VELORA
          </span>

          <h1>
            More Than Fashion.
            <br />
            <em>A Way of Living.</em>
          </h1>

          <p>
            Redefining modern menswear through timeless design,
            thoughtful details and effortless sophistication.
          </p>

          <Link href="/shop" className="about-button">
            EXPLORE COLLECTION →
          </Link>
        </div>
      </section>

      {/* INTRODUCTION SECTION */}
      <section className="about-intro">
        <div className="about-intro-image">
          <img
            src="https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=1000&q=85"
            alt="VELORA modern menswear"
          />
        </div>

        <div className="about-intro-content">
          <span className="about-eyebrow">
            OUR STORY
          </span>

          <h2>
            Created With a Vision.
            Designed With Purpose.
          </h2>

          <p>
            VELORA was created with one simple belief:
            style should feel effortless, timeless and personal.
          </p>

          <p>
            We bring together modern silhouettes, refined
            essentials and carefully considered details to
            create menswear that feels relevant beyond seasons
            and trends.
          </p>

          <p>
            Every collection reflects our appreciation for
            simplicity, quality and individuality.
          </p>

          <Link href="/shop" className="about-text-link">
            DISCOVER OUR COLLECTION →
          </Link>
        </div>
      </section>

      {/* BRAND STATEMENT */}
      <section className="about-quote">
        <span className="about-eyebrow">
          OUR PHILOSOPHY
        </span>

        <h2>
          True style is not about being noticed.
          <em> It's about being remembered.</em>
        </h2>
      </section>

      {/* VALUES SECTION */}
      <section className="about-values">
        <div className="about-values-heading">
          <span className="about-eyebrow">
            WHAT DEFINES US
          </span>

          <h2>The VELORA Philosophy</h2>

          <p>
            The principles behind everything we create.
          </p>
        </div>

        <div className="about-value-grid">
          <article className="about-value-card">
            <span>01</span>

            <h3>Timeless Design</h3>

            <p>
              Styles that go beyond temporary trends
              and remain relevant through every season.
            </p>
          </article>

          <article className="about-value-card">
            <span>02</span>

            <h3>Thoughtful Details</h3>

            <p>
              A considered approach to silhouettes,
              textures, colours and everyday comfort.
            </p>
          </article>

          <article className="about-value-card">
            <span>03</span>

            <h3>Modern Identity</h3>

            <p>
              Contemporary menswear designed to
              complement individuality and personal expression.
            </p>
          </article>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="about-cta">
        <span className="about-eyebrow">
          MAKE IT YOURS
        </span>

        <h2>
          Discover Your Signature Style.
        </h2>

        <Link href="/shop" className="about-button">
          SHOP THE COLLECTION →
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-main">

          <div className="footer-brand">
            <Link href="/" className="logo">
              VELORA<span>.</span>
            </Link>

            <p>
              Timeless essentials. Modern identity.
            </p>
          </div>

          <div className="footer-column">
            <h3>EXPLORE</h3>

            <Link href="/shop">Shop All</Link>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
          </div>

          <div className="footer-column">
            <h3>ACCOUNT</h3>

            <Link href="/account">My Account</Link>
            <Link href="/cart">Shopping Bag</Link>
          </div>

        </div>

        <div className="footer-bottom">
          <p>
            © 2026 VELORA. Developed under SK Solution.
          </p>
        </div>
      </footer>

    </main>
  );
}
