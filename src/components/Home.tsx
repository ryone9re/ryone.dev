import { useRef, useState } from "react";
import "../ui/styles.css";
import { About } from "./About";
import { Footer } from "./Footer";
import { Hero } from "./Hero";
import { OrbitMark, Arrow } from "./Icons";
import { usePageMotion } from "../graphics/use-page-motion";

export default function Home() {
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  usePageMotion(root, paused);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="site-shell" id="top" ref={root}>
        <div className="journey-progress" aria-hidden="true" />
        <div className="gravity-cursor" aria-hidden="true">
          <span />
        </div>
        <header className="site-header">
          <a className="wordmark" href="#top" aria-label="ryone.dev home">
            <OrbitMark />
            <span>
              ryone<span className="wordmark-suffix">.dev</span>
            </span>
          </a>
          <nav aria-label="Main navigation">
            <a href="#top">
              <span className="nav-dot" />
              Home
            </a>
            <a href="#about">About</a>
            <a href="#elsewhere">Elsewhere</a>
          </nav>
          <a
            className="header-blog"
            href="https://blog.ryone.dev"
            target="_blank"
            rel="noopener noreferrer"
          >
            Read my blog <Arrow />
          </a>
        </header>
        <main id="main">
          <Hero paused={paused} onPauseChange={setPaused} />
          <div className="dimension-ribbon" aria-hidden="true">
            <div className="ribbon-track">
              {[0, 1].map((copy) => (
                <div className="ribbon-unit" key={copy}>
                  <span>SPACE</span>
                  <OrbitMark />
                  <span>TIME</span>
                  <OrbitMark />
                  <em>curiosity.</em>
                  <span className="ribbon-star">✳</span>
                </div>
              ))}
            </div>
          </div>
          <About paused={paused} />
          <Footer />
        </main>
        <footer className="site-footer">
          <a href="#top" className="footer-brand">
            ryone.dev <span>© {new Date().getFullYear()}</span>
          </a>
          <span className="footer-note">
            A small presence in an infinite universe.
          </span>
          <a href="#top" className="back-top">
            Back to orbit <Arrow direction="up" />
          </a>
        </footer>
      </div>
    </>
  );
}
