import { personal, links } from "../data/portfolio.js";

export default function Contact() {
  return (
    <section id="contact" className="section">
      <h2 className="section-title">Contact</h2>
      <p className="contact-text">
        I'm looking for internship and entry-level opportunities. Feel free to reach out.
      </p>
      <div className="contact-list">
        <a href={`mailto:${personal.email}`} className="btn primary">{personal.email}</a>
        <a href={`tel:${personal.phone.replace(/\s/g, "")}`} className="btn">{personal.phone}</a>
        <a href={links.linkedin} target="_blank" rel="noreferrer" className="btn">LinkedIn</a>
        <a href={links.github} target="_blank" rel="noreferrer" className="btn">GitHub</a>
      </div>
    </section>
  );
}