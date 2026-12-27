import Link from "next/link";
import { ArrowUpRight, Leaf, Menu } from "lucide-react";

const navigation = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Attractions", href: "#attractions" },
  { label: "Tickets", href: "/book" },
  { label: "Contact", href: "#contact" },
];

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#hero-title">Skip to main content</a>
      <main id="home" className="home-page">
      <header className="site-header">
        <div className="nav-shell">
          <Link className="brand" href="/" aria-label="Parkside home">
            <span className="brand-mark" aria-hidden="true"><Leaf size={21} strokeWidth={2.2} /></span>
            <span className="brand-name">Parkside<span>.</span></span>
          </Link>

          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map((item, index) => (
              <Link key={item.label} className={index === 0 ? "nav-link active" : "nav-link"} href={item.href} aria-current={index === 0 ? "page" : undefined}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="account-actions">
            <Link className="login-link" href="/login">Log in</Link>
            <Link className="signup-button" href="/register">Sign up</Link>
          </div>

          <details className="mobile-menu">
            <summary aria-label="Open navigation menu"><Menu size={23} /><span className="sr-only">Menu</span></summary>
            <nav className="mobile-nav" aria-label="Mobile navigation">
              {navigation.map((item) => <Link key={item.label} href={item.href}>{item.label}</Link>)}
              <Link href="/login">Log in</Link>
              <Link className="mobile-signup" href="/register">Sign up</Link>
            </nav>
          </details>
        </div>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="hero-kicker"><span aria-hidden="true" /> A little closer to nature</p>
          <h1 id="hero-title" tabIndex={-1}>Make room<br />for <span>the outdoors.</span></h1>
          <p className="hero-description">Trade the noise for open skies, winding paths, and a day well spent together. Your next escape starts here.</p>
          <div className="hero-actions">
            <Link className="book-button" href="/book">Book tickets <ArrowUpRight size={18} aria-hidden="true" /></Link>
            <Link className="explore-link" href="#about">Explore the park <span aria-hidden="true">↓</span></Link>
          </div>
          <div className="hero-note"><span className="note-rule" aria-hidden="true" /><p>A greener kind of getaway,<br />right around the corner.</p></div>
        </div>
        <div className="hero-visual" role="img" aria-label="Sunlight falling through a green park canopy onto a quiet path">
          <div className="image-caption"><span className="caption-dot" /> Find your own pace <span className="caption-divider" /> Spend the day outside</div>
        </div>
        <div className="hero-edge" aria-hidden="true" />
      </section>
      </main>
    </>
  );
}
