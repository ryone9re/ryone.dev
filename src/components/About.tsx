export function About({ paused }: { paused: boolean }) {
  const interests = [
    "Rust",
    "Haskell",
    "Distributed Systems",
    "Dog",
    "Lo-Fi",
    "Sakanaction",
    "Gyudon",
  ];
  return (
    <section
      id="about"
      className="about section-block"
      aria-labelledby="about-title"
    >
      <div className="section-index micro">
        <span>01 / THE OBSERVER</span>
        <span>NOT ALL THAT SERIOUS.</span>
      </div>
      <div className="about-grid">
        <div className="about-heading">
          <h2 id="about-title" data-reveal>
            Human,
            <br />
            <em>after all.</em>
          </h2>
          <div
            className={`orbital-sketch ${paused ? "is-paused" : ""}`}
            aria-hidden="true"
          >
            <svg viewBox="0 0 260 180" fill="none">
              <g className="sketch-orbits">
                <ellipse cx="130" cy="90" rx="98" ry="35" />
                <ellipse
                  cx="130"
                  cy="90"
                  rx="98"
                  ry="35"
                  transform="rotate(60 130 90)"
                />
                <ellipse
                  cx="130"
                  cy="90"
                  rx="98"
                  ry="35"
                  transform="rotate(120 130 90)"
                />
              </g>
              <circle cx="130" cy="90" r="5" className="sketch-core" />
              <path
                d="M15 90h32m166 0h32M130 0v12m0 156v12"
                className="sketch-guide"
              />
              <circle cx="218" cy="74" r="3" className="sketch-core" />
            </svg>
            <span className="micro">FIG. 01 — A WORK IN PROGRESS</span>
          </div>
        </div>
        <div className="about-copy">
          <p className="about-intro" data-reveal>
            An engineer. A collection of curiosities.
            <br />A very small part of a very big universe.
          </p>
          <p data-reveal>
            Sorry—this is where I <em>should</em> list my tech passions and
            strongest stacks, but I’m a slightly un-serious engineer, so…
            nothing here. Appreciate you stopping by anyway.
          </p>
          <p data-reveal>
            Side gigs? I’m always game—<em>if</em> the pay’s on point. If I name
            a number first I end up looking like the villain, so hit me with
            your offer. I’m chill: buy me some legit <strong>yakiniku</strong>{" "}
            and we’re square.
          </p>
          <p className="bio-aside" data-reveal>
            (Geeks write their bios like this, right?)
          </p>
          <div className="interests" data-reveal>
            <h3 className="micro">THINGS IN MY ORBIT</h3>
            <ul>
              {interests.map((interest, i) => (
                <li key={interest} data-reveal data-reveal-delay={i * 65}>
                  {i < 3 && <span className="interest-dot" />}
                  {interest}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
