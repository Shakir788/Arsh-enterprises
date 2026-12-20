"use client";

import { motion } from "framer-motion";

const EASE_LUXURY = [0.16, 1, 0.3, 1] as const;

const FEATURES = [
  {
    title: "Marine-Grade SS 316",
    detail:
      "Stainless steel that resists Mumbai's coastal humidity, where standard SS 304 corrodes within years.",
    icon: ["M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z", "M9 12l2 2 4-4"],
  },
  {
    title: "Precision Tensioning",
    detail:
      "Aluminium ferrules keep every wire perfectly taut for years, so your grill stays secure and straight.",
    icon: [
      "M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1",
      "M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1",
    ],
  },
  {
    title: "Made to Measure",
    detail:
      "Every grill, net and partition is matched to your exact window, door or opening.",
    icon: [
      "M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z",
      "m14.5 12.5 2-2",
      "m11.5 9.5 2-2",
      "m8.5 6.5 2-2",
      "m17.5 15.5 2-2",
    ],
  },
  {
    title: "Free Measurement",
    detail: "Free on-site measurement across Mumbai & Thane.",
    icon: ["M3 11l9-8 9 8", "M5 10v10h14V10", "M10 20v-6h4v6"],
  },
  {
    title: "Safe for Your Family",
    detail:
      "Nearly invisible grills keep children, pets and elderly family members safe without blocking your view.",
    icon: [
      "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",
    ],
  },
  {
    title: "6+ Years, 1000+ Clients",
    detail:
      "Trusted by 1000+ homes and businesses across Mumbai & Thane.",
    icon: [
      "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z",
      "M8.2 13.9 7 22l5-3 5 3-1.2-8.1",
    ],
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-surface-alt px-6 py-24 md:py-40">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: EASE_LUXURY }}
          className="mx-auto mb-16 max-w-2xl text-center"
        >
          <p className="mb-4 text-sm font-medium tracking-[0.2em] text-accent-gold">
            WHY CHOOSE US
          </p>
          <h2 className="font-display text-3xl font-medium leading-tight text-text-primary md:text-4xl">
            Built From What&apos;s{" "}
            <span className="italic text-accent-gold">Underneath</span>,
            <br />
            Not Just What You See
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-text-secondary">
            Every Arsh Enterprises installation uses marine-grade SS 316 —
            engineered to resist Mumbai&apos;s coastal humidity for years,
            not months.
          </p>
        </motion.div>

        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.7,
                delay: (i % 3) * 0.1,
                ease: EASE_LUXURY,
              }}
              className="glass-panel relative p-7"
            >
              <span className="absolute right-6 top-6 text-xs font-medium tracking-[0.2em] text-text-muted">
                {String(i + 1).padStart(2, "0")}
              </span>

              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-accent-gold/30 bg-accent-gold/10 text-accent-gold">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {feature.icon.map((d) => (
                    <path key={d} d={d} />
                  ))}
                </svg>
              </div>

              <h3 className="mt-6 font-display text-lg font-medium text-text-primary">
                {feature.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                {feature.detail}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}