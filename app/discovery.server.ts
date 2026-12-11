import { publicPages, siteDescription, siteName, siteOrigin } from "./site";
import { getProjectsWithImages } from "./data/projects";

type Page = {
  path: string;
  title: string;
  image?: string;
};

function collectionPages(): Page[] {
  return getProjectsWithImages().map((project) => ({ path: "/projects/" + project.slug, title: project.name, image: project.thumbnail ?? undefined }));
}

function escapeXml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function response(body: string, type: string) {
  return new Response(body, {
    headers: {
      "Content-Type": type + "; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}

export function sitemap() {
  const origin = siteOrigin;
  const pages: Page[] = [
    ...publicPages,
    ...collectionPages(),
  ];
  const entries = pages.map(({ path, image }) => {
    const location = escapeXml(new URL(path, origin).href);
    const imageTag = image
      ? "<image:image><image:loc>" + escapeXml(new URL(image, origin).href) + "</image:loc></image:image>"
      : "";
    return "  <url><loc>" + location + "</loc>" + imageTag + "</url>";
  });
  return response([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n"), "application/xml");
}

export function robots() {
  const origin = siteOrigin;
  return response("User-agent: *\nAllow: /\n\nSitemap: " + new URL("/sitemap.xml", origin).href + "\n", "text/plain");
}

export function llms() {
  const origin = siteOrigin;
  function link({ path, title }: Page) {
    return "- [" + title.trim().replace(/[\r\n]+/g, " ").replace(/[\[\]]/g, "\\$&") + "](" + new URL(path, origin).href + ")";
  }

  const entries = collectionPages();
  return response([
    "# " + siteName,
    "",
    "> " + siteDescription,
    "",
    "## Main pages",
    "",
    ...publicPages.map(link),
    ...(entries.length ? ["", "## Portfolio", "", ...entries.map(link)] : []),
    "",
  ].join("\n"), "text/plain");
}
