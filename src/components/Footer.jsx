import { personal } from "../data/portfolio.js";

export default function Footer() {
  return (
    <footer className="footer">
      <p>© {new Date().getFullYear()} {personal.name}. Built with React.</p>
    </footer>
  );
}