import { Arrow, OrbitMark } from "./Icons";
const destinations = [
  {
    number: "001",
    name: "GitHub",
    description: "Things I build.",
    handle: "@ryone9re",
    url: "https://github.com/ryone9re",
  },
  {
    number: "002",
    name: "X / Twitter",
    description: "Signals from everyday life.",
    handle: "@ryone9re",
    url: "https://x.com/ryone9re",
  },
  {
    number: "003",
    name: "Blog",
    description: "A few thoughts, in writing.",
    handle: "blog.ryone.dev",
    url: "https://blog.ryone.dev",
  },
];
export function Footer() {
  return (
    <section
      id="elsewhere"
      className="elsewhere section-block"
      aria-labelledby="elsewhere-title"
    >
      <div className="section-index micro">
        <span>02 / OTHER COORDINATES</span>
        <OrbitMark />
      </div>
      <div className="elsewhere-heading" data-reveal>
        <h2 id="elsewhere-title">
          The universe is big.
          <br />
          <em>Let’s stay in touch.</em>
        </h2>
        <p>
          You can find me
          <br />
          in these little corners of it.
        </p>
      </div>
      <div className="destination-grid">
        {destinations.map((destination, index) => (
          <a
            key={destination.name}
            className="destination"
            data-reveal
            data-reveal-delay={index * 140}
            href={destination.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="destination-top micro">
              <span>↗ {destination.number}</span>
              <span>{destination.handle}</span>
            </div>
            <div className="destination-name">
              <h3>{destination.name}</h3>
              <Arrow />
            </div>
            <p>{destination.description}</p>
          </a>
        ))}
      </div>
      <div className="endnote micro" data-reveal>
        <span className="status-light" /> TRANSMISSION ENDS. CURIOSITY
        CONTINUES.
      </div>
    </section>
  );
}
