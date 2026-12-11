export const siteName = "THU Design Projects";
export const siteDescription = "A residential interior design portfolio featuring projects across Greater Vancouver.";
export const siteOrigin = "https://www.thudesignprojects.ca";

export const publicPages = [
  { path: "/", file: "routes/home.tsx", title: "Home" },
  { path: "/about", file: "routes/about.tsx", title: "About" },
  { path: "/projects", file: "routes/projects.tsx", title: "Projects" },
  { path: "/contact", file: "routes/contact.tsx", title: "Contact" },
] as const;
