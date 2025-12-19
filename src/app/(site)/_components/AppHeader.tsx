import Link from "next/link";

export default function AppHeader() {
  return (
    <header className="header">
      <Link className="brand" href="/">
        <img
          className="brand-logo"
          src="https://r2bucket.randompokemongenerators.com/random-pokemon.ico"
          alt="Random Pokemon Generator logo"
        />
        <div>
          <p className="brand-title">Random Pokemon Generator</p>
          <p className="brand-tagline">Surprise your next team build</p>
        </div>
      </Link>
      <nav className="nav">
        <Link className="nav-link" href="/">
          Home
        </Link>
      </nav>
    </header>
  );
}
