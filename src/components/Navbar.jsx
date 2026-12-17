import { personal } from "../data/portfolio.js";

const navItems = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
];

export default function Navbar() {
  return (
    <header className="navbar">
      <a href="#hero" className="logo">
        {personal.name.split()[0]}
        <span>.</span>
      </a>
      <nav className="nav-right">
        <ul>
          {navItems.map((item) => (
            <li key={item.label}>
              <a href={item.href}>{item.label}</a>
            </li>
          ))}
        </ul>
        <a href="#contact" className="btn dark">Contact</a>
        <a href="#projects" className="btn primary">View work</a>
      </nav>
    </header>
  );
}