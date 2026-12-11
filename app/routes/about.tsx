import { socialPreview } from "../social-preview";
import { siteOrigin } from "../site";
import AboutHero from "../components/about/about-hero";
import Narrative from "../components/about/narrative";
import Pillars from "../components/about/pillars";
import Craftsmanship from "../components/about/craftsmanship";
import CTA from "../components/about/cta";
import type { Route } from "./+types/about";

export function meta({ }: Route.MetaArgs) {
    return [
        { tagName: "link" as const, rel: "canonical", href: new URL("/about", siteOrigin).href },
        { property: "og:url", content: new URL("/about", siteOrigin).href },
        { title: "THU Design Projects | About Us" },
        { name: "description", content: "Designing with Intention. A luxury residential design studio focused on the intersection of architectural philosophy and tactile craftsmanship." },
        // Open Graph tags
        { property: "og:type", content: "website" },
        { property: "og:title", content: "THU Design Projects | About Us" },
        { property: "og:description", content: "Designing with Intention. A luxury residential design studio focused on the intersection of architectural philosophy and tactile craftsmanship." },
        { property: "og:image", content: new URL(socialPreview("/projects/groveland_road_928/groveland-road-928-west-vancouver-1.avif"), siteOrigin).href },
        // Twitter Card tags
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: "THU Design Projects | About Us" },
        { name: "twitter:description", content: "Designing with Intention. A luxury residential design studio focused on the intersection of architectural philosophy and tactile craftsmanship." },
        { name: "twitter:image", content: new URL(socialPreview("/projects/groveland_road_928/groveland-road-928-west-vancouver-1.avif"), siteOrigin).href },
    ];
}

export default function About() {
    return (
        <main>
            <AboutHero />
            <Narrative />
            <Pillars />
            <Craftsmanship />
            <CTA />
        </main>
    );
}
