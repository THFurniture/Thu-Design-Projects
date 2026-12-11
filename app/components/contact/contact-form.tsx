import { imageAttributes } from "../../image-attributes";
import { motion } from "framer-motion";
import { useFetcher } from "react-router";
import { Button } from "../../ui/button";
import type { ContactActionData } from "../../lib/contact-form.server";

type ContactFormProps = {
  startedAt: number;
};

const fieldClassName =
  "w-full rounded-none bg-[#121212]/70 border-b border-white/10 px-0 py-4 text-white caret-[#EFEDE8] shadow-[inset_0_0_0_1000px_rgba(18,18,18,0.7)] outline-none transition-colors placeholder:text-white/35 focus:border-[#8B877D] focus:bg-[#121212]/90 autofill:[-webkit-text-fill-color:#ffffff] autofill:shadow-[inset_0_0_0_1000px_rgba(18,18,18,0.95)]";

export default function ContactForm({ startedAt }: ContactFormProps) {
  const fetcher = useFetcher<ContactActionData>();
  const pending = fetcher.state !== "idle";
  const response = fetcher.data;
  const fieldErrors = response?.fieldErrors;

  return (
    <section className="relative min-h-screen bg-[#121212] flex flex-col lg:flex-row overflow-hidden">
      
      {/* 1. The Content Side (Scrollable) */}
      <div className="w-full lg:w-3/5 px-6 md:px-12 lg:px-24 py-28 md:py-32 flex flex-col justify-center z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl"
        >
          <h1 className="text-white text-5xl md:text-8xl font-serif tracking-tighter mb-16">
            Inquire <br />
            <span className="italic font-light text-[#8B877D]">With us</span>
          </h1>

          <fetcher.Form method="post" className="space-y-10">
            <input type="hidden" name="startedAt" value={startedAt} />
            <div className="hidden" aria-hidden="true">
              <label htmlFor="company">Company</label>
              <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-2">
                <label htmlFor="contact-name" className="text-[9px] uppercase tracking-[0.4em] text-[#8B877D] font-bold">Identity</label>
                <input
                  id="contact-name"
                  required
                  name="name"
                  type="text"
                  placeholder="Your Name"
                  maxLength={120}
                  aria-invalid={fieldErrors?.name ? true : undefined}
                  className={fieldClassName}
                />
                {fieldErrors?.name && <p className="text-xs text-red-300">{fieldErrors.name}</p>}
              </div>
              <div className="space-y-2">
                <label htmlFor="contact-email" className="text-[9px] uppercase tracking-[0.4em] text-[#8B877D] font-bold">Email</label>
                <input
                  id="contact-email"
                  required
                  name="email"
                  type="email"
                  placeholder="email@domain.com"
                  maxLength={254}
                  aria-invalid={fieldErrors?.email ? true : undefined}
                  className={fieldClassName}
                />
                {fieldErrors?.email && <p className="text-xs text-red-300">{fieldErrors.email}</p>}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[9px] uppercase tracking-[0.4em] text-[#8B877D] font-bold">Project Scope</label>
              <div className="flex flex-wrap gap-3">
                {['Residential', 'Interior', 'Consultation'].map((type) => (
                  <label key={type} className="cursor-pointer">
                    <input required type="radio" name="scope" value={type} className="peer hidden" />
                    <span className="px-5 py-2 border border-white/10 text-white/30 text-[10px] uppercase tracking-widest peer-checked:bg-white peer-checked:text-black transition-all">
                      {type}
                    </span>
                  </label>
                ))}
              </div>
              {fieldErrors?.scope && <p className="text-xs text-red-300">{fieldErrors.scope}</p>}
            </div>

            <div className="space-y-2">
              <label htmlFor="contact-message" className="text-[9px] uppercase tracking-[0.4em] text-[#8B877D] font-bold">Message</label>
              <textarea
                id="contact-message"
                required
                name="message"
                rows={3}
                placeholder="Tell us about the space..."
                maxLength={4000}
                aria-invalid={fieldErrors?.message ? true : undefined}
                className={`${fieldClassName} resize-none`}
              />
              {fieldErrors?.message && <p className="text-xs text-red-300">{fieldErrors.message}</p>}
            </div>

            <div className="pt-6">
              <Button disabled={pending} className="w-full md:w-auto px-12 h-14 bg-white text-black hover:bg-[#8B877D] hover:text-white transition-all uppercase tracking-[0.2em] font-bold text-sm">
                {pending ? "Processing..." : "Submit Inquiry"}
              </Button>
            </div>
          </fetcher.Form>

          {response?.message && (
            <p className={`mt-6 text-sm italic font-serif ${response.ok ? "text-[#8B877D]" : "text-red-300"}`}>
              {response.message}
            </p>
          )}
        </motion.div>
      </div>

      {/* 2. The Visual Side (Fixed/Sticky on Desktop) */}
      <div className="hidden lg:block w-2/5 relative">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <motion.img 
            {...imageAttributes("/projects/claysmith_rd_8128/claysmith-rd-8128-richmond-10.avif")}
            initial={{ scale: 1.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.7 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            src="/projects/claysmith_rd_8128/claysmith-rd-8128-richmond-10.avif"
            alt=""
            role="presentation"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#121212] via-transparent to-transparent" />
        </div>
      </div>

    </section>
  );
}
