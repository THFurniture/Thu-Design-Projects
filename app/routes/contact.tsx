import { socialPreview } from "../social-preview";
import { siteOrigin } from "../site";
import ContactForm from "../components/contact/contact-form";
import { handleContactFormSubmission } from "../lib/contact-form.server";
import type { ContactActionData } from "../lib/contact-form.server";
import type { Route } from "./+types/contact";
import { data } from "react-router";

export function loader() {
    return {
        startedAt: Date.now(),
    };
}

export async function action({ request }: Route.ActionArgs) {
    const result: ContactActionData = await handleContactFormSubmission(request);
    return data(result, { status: result.ok ? 200 : 400 });
}

export function meta({ }: Route.MetaArgs) {
    return [
        { tagName: "link" as const, rel: "canonical", href: new URL("/contact", siteOrigin).href },
        { property: "og:url", content: new URL("/contact", siteOrigin).href },
        { title: "THU Design Projects | Contact" },
        { name: "description", content: "Contact THU Design Projects to discuss a residential or commercial design commission and tell the studio about your proposed project." },
        // Open Graph tags
        { property: "og:type", content: "website" },
        { property: "og:title", content: "THU Design Projects | Contact" },
        { property: "og:description", content: "Contact THU Design Projects to discuss a residential or commercial design commission and tell the studio about your proposed project." },
        { property: "og:image", content: new URL(socialPreview("/projects/quayside_dr_680/quayside-dr-680-4405-new-westminster-1.avif"), siteOrigin).href },
        // Twitter Card tags
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: "THU Design Projects | Contact" },
        { name: "twitter:description", content: "Contact THU Design Projects to discuss a residential or commercial design commission and tell the studio about your proposed project." },
        { name: "twitter:image", content: new URL(socialPreview("/projects/quayside_dr_680/quayside-dr-680-4405-new-westminster-1.avif"), siteOrigin).href },
    ];
}

export default function Contact({ loaderData }: Route.ComponentProps) {
    return (
        <main>
            <ContactForm startedAt={loaderData.startedAt} />
        </main>
    );
}
