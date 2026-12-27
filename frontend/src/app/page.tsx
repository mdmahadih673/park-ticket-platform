import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";

export default function HomePage() {
  return (
    <div className="home-page">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-image" role="img" aria-label="Ramna Lake in Dhaka, reflecting the green tree canopy around its banks" />
        <div className="hero-shade" aria-hidden="true" />

        <a className="skip-link" href="#hero-title">Skip to main content</a>

        <SiteHeader />

        <main id="main-content" className="hero-inner" tabIndex={-1}>
          <div className="hero-copy">
            <p className="hero-kicker"><span aria-hidden="true" /> Your day, a little greener</p>
            <h1 id="hero-title" tabIndex={-1}>Find your<br />way back <span>outside.</span></h1>
            <p className="hero-description">A quiet walk by the water. A little more time beneath the trees. Make room for a day that moves at your pace.</p>
            <div className="hero-actions">
              <Link className="book-button" href="/book">Book tickets <ArrowUpRight size={18} aria-hidden="true" /></Link>
              <Link className="explore-link" href="#about">Explore park <ArrowDown size={16} aria-hidden="true" /></Link>
            </div>
          </div>
          <a className="photo-credit" href="https://commons.wikimedia.org/wiki/File:Ramna_Lake_in_Ramna_Park_.jpg" target="_blank" rel="noreferrer">
            Ramna Lake, Dhaka <span aria-hidden="true">·</span> photo by Salim Khandoker, CC0
          </a>
        </main>
        <div className="hero-scroll" aria-hidden="true"><span /> Scroll to explore</div>
      </section>
    </div>
  );
}
