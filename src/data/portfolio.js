export const personal = {
  name: "Mohammed Shan V C",
  role: "Full Stack Developer",
  location: "Perinthalmanna, Kerala, India",
  email: "mohammedshanvc@gmail.com",
  phone: "+91 7510847452",
  summary:
    "BCA graduate from the University of Calicut, currently training in Python Full Stack Development at HACA. I build web applications with Python, Django, FastAPI, React, and JavaScript, and I'm looking for internship and entry-level opportunities to grow as a software developer.",
  resumeUrl: "#",
};

export const links = {
  github: "https://github.com/mohammedshanvc-droid",
  linkedin: "https://linkedin.com/in/mohammad-shan-v-c-2628a5346",
  
};

export const skills = {
  Languages: ["Python", "JavaScript", "SQL", "HTML5", "CSS3"],
  Frontend: ["React", "Tailwind CSS", "Responsive Design", "Django Templates", "Jinja2"],
  "Backend & APIs": ["Django", "FastAPI", "SQLAlchemy", "REST APIs", "JWT", "RBAC", "CSRF Protection"],
  Databases: ["MySQL"],
  Tools: ["Git", "GitHub", "Render"],
};

export const projects = [
  {
    title: "BuildRight Construction Management System",
    subtitle: "Residential Construction Management Platform",
    image: "builders.png",
    date: "Dec 2026",
    tech: ["Python", "FastAPI", "MySQL", "SQLAlchemy", "Alembic", "Jinja2", "JWT", "JavaScript"],
    highlights: [
      "Admin, Staff, and Customer roles with JWT authentication, bcrypt hashing, and role-based API access.",
      "Project management with automatic creation of 13 construction stages, staff assignments, status updates, and dated progress reports.",
      "Payment request workflow with payment history and Admin or Staff verification, plus materials management with supplier details.",
      "Complaint tracking (Pending, In Progress, Resolved, Rejected), project image galleries, and notifications with admin broadcasts.",
    ],
    live: "",
    github: "",
  },
  {
    title: "Kerala Boats",
    subtitle: "Houseboat Listing & Booking Platform",
    image: "boats.png",
    date: "Nov 2026",
    tech: ["FastAPI", "MySQL", "SQLAlchemy", "Jinja2", "HTML", "CSS"],
    highlights: [
      "Full-stack houseboat listing and booking-enquiry platform with separate routers for auth, houseboats, admin, and a JSON API.",
      "Registration and login with bcrypt hashing and customer/admin roles. Customers search by location, view galleries and menus, post reviews, and send enquiries via WhatsApp.",
      "Admin dashboard with full CRUD, Pillow-validated image uploads, and a JWT-protected read-only API. Deployed on Render.",
    ],
    live: "https://keralaboats.onrender.com",
    github: "https://github.com/mohammedshanvc-droid/KeralaBoats",
  },
  {
    title: "BookTrack",
    subtitle: "Book Discovery & Reading Tracker",
    image: "booktrack.png",
    date: "Oct 2026",
    tech: ["Django 5.2", "MySQL", "HTML", "CSS", "Open Library API"],
    highlights: [
      "Secure registration, login, and email-based password reset with private user data and CSRF protection.",
      "Book search via the Open Library API, plus an Internet Archive online reader that saves the last-read page.",
      "Relational MySQL schema for reading lists, favorites, and reading history, with a dashboard showing live statistics.",
    ],
    live: "",
    github: "https://github.com/mohammedshanvc-droid/BookDiscoveryTracker",
  },
  {
    title: "Vehicle Service Management System",
    subtitle: "Service Center Management",
    image: "vehicle.png",
    date: "Sep 2026",
    tech: ["Python", "Django", "MySQL", "HTML", "CSS", "Git"],
    highlights: [
      "Manages customers, vehicles, service bookings, costs, and service history with full CRUD operations.",
      "Staff and customer authentication with password reset, unique customer IDs, and vehicle image management.",
      "Service status tracking across Pending, In Service, Completed, Delivered, and Cancelled stages.",
    ],
    live: "",
    github: "https://github.com/mohammedshanvc-droid/Vehicle-Service-Management-System",
  },
  {
    title: "Adidas India Homepage Clone",
    subtitle: "Responsive Frontend Practice",
    image: "adidas-clone.png",
    date: "Aug 2026",
    tech: ["HTML5", "CSS3", "Flexbox", "CSS Grid"],
    highlights: [
      "Responsive homepage clone with sticky navbar, hero banner, product sections, football kit showcase, and multi-column footer.",
      "Built with Flexbox, CSS Grid, and media queries. A learning project, not affiliated with Adidas.",
    ],
    live: "",
    github: "https://github.com/mohammedshanvc-droid/Adidas-India-clone",
  },
  {
    title: "Online Resume Builder with Job Portal",
    subtitle: "College Project, University of Calicut",
    image: "resume-builder.png",
    date: "Dec 2025 – Jan 2026",
    tech: ["Django", "MySQL 8.0", "HTML", "CSS"],
    highlights: [
      "Multi-role authentication (Admin, Candidate, Employer) with a dashboard for each role.",
      "Live resume editor with real-time preview, 6 templates, color themes, and PDF export.",
      "Job posting, search, filtering, application tracking, and an admin panel.",
    ],
    live: "",
    github: "",
  },
  
];

export const experience = [
  {
    role: "Python Full Stack Developer Trainee (Apprenticeship)",
    company: "HACA, Kozhikode",
    date: "Jun 2026 – Present",
    detail: "Hands-on training in Advanced Python Django with Gen AI.",
  },
  {
    role: "Project Training",
    company: "Ofsys Educations",
    date: "Dec 2025 – Jan 2026",
    detail: "Completed the Online Resume Builder project and received a Certificate of Project Completion.",
  },
];

export const education = [
  {
    degree: "Bachelor of Computer Applications (BCA)",
    school: "ISS Arts and Science College, University of Calicut",
    date: "2023 – 2026",
  },
  {
    degree: "Higher Secondary, Computer Science and IT",
    school: "Technical Higher Secondary School",
    date: "2021 – 2023",
  },
];