"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { HiArrowTurnDownRight } from "react-icons/hi2";
import { cn } from "@/lib/utils";
import SideLabel from "@/components/sections/archive/SideLabel";
import { t } from "@/components/sections/archive/styles";

// Spacing is read off the design: --u is one design pixel. It shrinks with the
// window height (so the send button stays in view) but never grows past what
// the column width allows. Phones and tablets use plain pixels.
// Type sizes and colours are the site's own (see archive/styles.ts), so on
// desktop they use the same --spacing unit as every other page.
const unit =
  "[--u:1px] xl:[--u:min(calc(min(100vw,2560px)*0.000742),max(0.92px,calc((100svh_-_72px)/866)))]";

// small bracketed tag — "[ 01 ]"
const tag =
  "block text-[13px] leading-[1.25] tracking-[0.05em] text-[#38362e] xl:text-[length:max(12px,calc(var(--spacing)*20))]";

// 16px or more, so phones don't zoom in when a field is tapped. The last two
// classes stop the browser painting its own colour behind autofilled answers.
const control =
  "mt-14 block w-full xl:mt-[calc(var(--u)*18)] [&:-webkit-autofill]:shadow-[inset_0_0_0_100px_#f9f5ec] [&:-webkit-autofill]:[-webkit-text-fill-color:#38362e] rounded-none border-0 bg-transparent p-0 text-[17px] leading-[1.4] tracking-[0.05em] text-[#38362e] caret-[#3da32e] outline-none xl:text-[length:max(16px,calc(var(--spacing)*24))]";

const fields = {
  name: "Please add your name.",
  email: "Please enter a valid email address.",
  message: "Please tell us a little about your project.",
} as const;

type FieldName = keyof typeof fields;

/** "[ 01 ]", the label, then the answer written on a single rule. */
function Field({
  n,
  id,
  label,
  required,
  error,
  className,
  children,
}: {
  n: number;
  id: FieldName | "company";
  label: string;
  required?: boolean;
  error?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label
      data-reveal
      data-no-draw
      className={cn(
        "group/field relative block cursor-text pb-px",
        className,
      )}
    >
      <span aria-hidden="true" className={tag}>
        [ {String(n).padStart(2, "0")} ]
      </span>
      <span
        id={`${id}-label`}
        className="mt-12 block text-[16px] leading-[1.3333] tracking-[0.05em] text-[#38362e] uppercase xl:mt-[calc(var(--u)*10)] xl:text-[length:max(15px,calc(var(--spacing)*24))]"
      >
        {label}
        {required && " *"}
      </span>
      {children}
      {/* the rule is a real element so it can draw in; green on hover and while typing,
          maroon if the answer is missing */}
      <span
        aria-hidden="true"
        data-draw-x
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[#38362e] transition-[background-color,box-shadow] duration-300 group-hover/field:bg-[#3da32e] group-hover/field:shadow-[0_1px_0_#3da32e] group-focus-within/field:bg-[#3da32e] group-focus-within/field:shadow-[0_1px_0_#3da32e]",
          error && "bg-[#7b2630] group-hover/field:bg-[#7b2630] group-hover/field:shadow-[0_1px_0_#7b2630] group-focus-within/field:bg-[#7b2630] group-focus-within/field:shadow-[0_1px_0_#7b2630]",
        )}
      />
      {error && (
        <span
          id={`${id}-error`}
          role="alert"
          className="absolute top-full left-0 mt-8 block text-[14px] leading-[1.4] tracking-[0.05em] text-[#7b2630] xl:text-[length:max(13px,calc(var(--spacing)*18))]"
        >
          {fields[id as FieldName]}
        </span>
      )}
    </label>
  );
}

/**
 * Contact block: the invitation on the left, four numbered fields on the right.
 * There is no mail backend yet, so "Send" opens the visitor's email app with
 * the message written out.
 */
export default function ContactForm({ email }: { email: string }) {
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<FieldName, boolean>>>({});

  // a field that is missing or wrong (spaces alone count as missing)
  const isInvalid = (el: HTMLInputElement | HTMLTextAreaElement) =>
    !el.validity.valid || (el.required && !el.value.trim());

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;

    // checked here (noValidate) so messages sit in the page, not in browser pop-ups
    const invalid = (Object.keys(fields) as FieldName[]).filter((name) =>
      isInvalid(form.elements.namedItem(name) as HTMLInputElement),
    );
    setErrors(Object.fromEntries(invalid.map((name) => [name, true])));
    if (invalid.length) {
      setSent(false);
      (form.elements.namedItem(invalid[0]) as HTMLInputElement).focus();
      return;
    }

    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? "").trim();

    const lines = [
      get("message"),
      "",
      get("company") ? `Company / project: ${get("company")}` : "",
      "",
      get("name"),
      get("email"),
    ].filter((l, i, a) => l !== "" || (a[i - 1] !== "" && i !== 0));

    const subject = `Enquiry from ${get("name")}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    setSent(true);
  };

  // an error clears as soon as the field is put right
  const onInput = (e: FormEvent<HTMLFormElement>) => {
    const el = e.target as HTMLInputElement;
    const name = el.name as FieldName;
    if (errors[name] && !isInvalid(el)) setErrors((prev) => ({ ...prev, [name]: false }));
  };

  const a11y = (name: FieldName | "company") => ({
    name,
    "aria-labelledby": `${name}-label`,
    "aria-invalid": (name !== "company" && errors[name]) || undefined,
    "aria-describedby": name !== "company" && errors[name] ? `${name}-error` : undefined,
  });

  return (
    <div className={cn("grid grid-cols-1 border-b font-clash xl:grid-cols-[272fr_1648fr]", unit)}>
      <SideLabel label="Contact" />

      <div className="relative grid grid-cols-1 overflow-hidden px-24 pt-24 pb-32 md:px-40 md:pt-32 md:pb-80 xl:grid-cols-[57fr_423fr_627fr_50fr] xl:px-0 xl:py-0">
        {/* quarter circle in the bottom corner */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 hidden size-[calc(var(--u)*307)] rounded-tr-full border-t border-r border-[#38362e]/40 xl:block"
        />

        <div className="xl:col-start-2 xl:pt-[calc(var(--u)*96)]">
          <h1 className="font-normal text-[length:clamp(36px,10vw,56px)] leading-[1.15] tracking-normal text-[#38362e] xl:text-[length:max(36px,calc(var(--spacing)*64))]">
            Let’s build
            <br />
            what’s next.
          </h1>
          <p className={cn(t.body, "mt-20 max-w-520 text-[#38362e] xl:mt-[calc(var(--u)*28)] xl:max-w-none xl:leading-[1.5]")}>
            {/* the design's three lines on desktop */}
            Have a project in mind or just an idea <br className="hidden xl:inline" />
            you’d like to explore? Tell us a bit about it. <br className="hidden xl:inline" />
            We’ll get back to you soon.
          </p>
        </div>

        <form
          noValidate
          onSubmit={onSubmit}
          onInput={onInput}
          className="mt-48 xl:col-start-3 xl:mt-0 xl:pt-[calc(var(--u)*96)] xl:pb-[calc(var(--u)*112)]"
        >
          <div className="grid grid-cols-1 gap-y-48 md:grid-cols-2 md:gap-x-[calc(var(--u)*49)] xl:gap-y-[calc(var(--u)*34)]">
            <Field n={1} id="name" label="Your name" required error={errors.name}>
              <input {...a11y("name")} type="text" required autoComplete="name" className={control} />
            </Field>

            <Field n={2} id="email" label="Email" required error={errors.email}>
              <input {...a11y("email")} type="email" required autoComplete="email" className={control} />
            </Field>

            <Field n={3} id="company" label="Company or project (optional)" className="md:col-span-2">
              <input {...a11y("company")} type="text" autoComplete="organization" className={control} />
            </Field>

            <Field
              n={4}
              id="message"
              label="A little about what you’re building"
              required
              error={errors.message}
              className="md:col-span-2 xl:mt-[calc(var(--u)*7)]"
            >
              <textarea
                {...a11y("message")}
                required
                className={cn(control, "h-120 min-h-80 resize-y xl:h-[calc(var(--u)*84)]")}
              />
            </Field>
          </div>

          <div data-reveal className="mt-56 max-md:mt-32 flex flex-wrap items-center max-md:flex-col gap-x-32 gap-y-12 max-md:gap-y-0 xl:mt-[calc(var(--u)*48)]">
            <button
              type="submit"
              className="group inline-flex cursor-pointer items-center gap-[calc(var(--u)*18)] text-[22px] leading-[1.375] tracking-[0.05em] text-[#3da32e] uppercase xl:text-[length:max(22px,calc(var(--spacing)*32))] transition-colors duration-300 hover:text-[#2f7f24] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#2f7f24]"
            >
              <HiArrowTurnDownRight
                aria-hidden="true"
                className="size-[0.8em] shrink-0 transition-transform duration-300 group-hover:translate-x-6"
              />
              <span>Send enquiry</span>
            </button>
            <span role="status" className={cn(tag, "uppercase")}>
              {sent ? "Opening your email app" : ""}
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}
