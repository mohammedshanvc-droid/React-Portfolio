import { skills, experience, education } from "../data/portfolio.js";

export default function About() {
  return (
    <section id="about" className="section">
      <h2 className="section-title">About Me</h2>

      <div className="skills">
        {Object.entries(skills).map(([group, items]) => (
          <div className="card" key={group}>
            <h3>{group}</h3>
            <div className="tags">
              {items.map((s) => (
                <span className="tag" key={s}>{s}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="two-col">
        <div>
          <h3 className="sub-title">Experience</h3>
          {experience.map((e) => (
            <div className="card" key={e.role}>
              <h4>{e.role}</h4>
              <p className="muted">{e.company} · {e.date}</p>
              <p>{e.detail}</p>
            </div>
          ))}
        </div>
        <div>
          <h3 className="sub-title">Education</h3>
          {education.map((e) => (
            <div className="card" key={e.degree}>
              <h4>{e.degree}</h4>
              <p className="muted">{e.school}</p>
              <p className="muted">{e.date}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}