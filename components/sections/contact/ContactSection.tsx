import { HiArrowTurnDownRight } from "react-icons/hi2";
import { cn } from "@/lib/utils";
import { footerContent as f } from "@/lib/constants";
import SideLabel from "@/components/sections/archive/SideLabel";
import { t } from "@/components/sections/archive/styles";
import { h } from "@/components/sections/home/styles";
import ContactForm from "./ContactForm";

const emailLink =
  "group inline-flex max-w-full items-center gap-10 font-trial text-[length:clamp(22px,6vw,28px)] leading-[1.2] break-all transition-opacity duration-300 hover:opacity-60 md:text-[length:clamp(15px,2vw,24px)] xl:gap-14 xl:text-[length:max(20px,calc(var(--spacing)*44))]";

/**
 * Contact page — long, quiet, built from the same bordered grid as the
 * archive / home pages:
 *   1  enquiry form
 *   2  statement, then phone · email · social
 * Everything comes from lib/constants (footerContent).
 */
export default function ContactSection() {
  const phone = f.contact.find((c) => c.href?.startsWith("tel:"));
  const email = f.contact.find((c) => c.href?.startsWith("mailto:"));

  return (
    <section className={t.inner}>
      {/* 1 — form */}
      <ContactForm email={email?.href?.replace("mailto:", "") ?? ""} />

      {/* 2 — details */}
      <div className="grid grid-cols-1 border-b xl:grid-cols-[272fr_1648fr]">
        <SideLabel label="Studio" />

        <div>
          <div className="border-b px-24 py-32 md:px-40 md:py-48 xl:px-98 xl:pt-70 xl:pb-80">
            <h2 data-reveal className={h.h2}>
              {f.cta.label}.
            </h2>
          </div>

        <ul className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-[600fr_560fr_488fr]">
          <li data-reveal className="px-24 py-32 md:px-40 md:py-56 xl:px-0 xl:pt-90 xl:pr-40 xl:pb-90 xl:pl-98">
            <span className={t.label}>Call</span>
            <p className="mt-12 text-[length:clamp(20px,3.6vw,26px)] leading-[1.2] tracking-[0.05em] xl:text-[length:max(20px,calc(var(--spacing)*40))] xl:mt-28 xl:whitespace-nowrap">
              <a href={phone?.href} className="transition-opacity duration-200 hover:opacity-60">
                {phone?.label}
              </a>
            </p>
          </li>

          <li data-reveal className="border-t px-24 py-32 md:border-t-0 md:border-l md:px-40 md:py-56 xl:px-0 xl:pt-90 xl:pr-40 xl:pb-90 xl:pl-60">
            <span className={t.label}>Write to us</span>
            <a href={email?.href} className={cn(emailLink, "mt-12 xl:mt-28")}>
              <span>{email?.label}</span>
              <HiArrowTurnDownRight
                aria-hidden="true"
                className="size-[0.7em] shrink-0 text-[#3da32e] transition-transform duration-300 group-hover:translate-x-6"
              />
            </a>
          </li>

          <li data-reveal className="border-t px-24 py-32 md:border-t-0 md:border-l md:px-40 md:py-56 xl:px-0 xl:pt-90 xl:pr-40 xl:pb-90 xl:pl-60">
            <span className={t.label}>Follow</span>
            <ul className="mt-12 space-y-6 xl:mt-28 xl:space-y-12">
              {f.socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(t.body, "inline-flex items-center gap-12 uppercase transition-opacity duration-200 hover:opacity-60 xl:gap-16")}
                  >
                    <s.icon aria-hidden="true" className="size-[1em] shrink-0" />
                    <span>{s.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </li>
        </ul>
        </div>
      </div>
    </section>
  );
}
