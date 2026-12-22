"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform, useInView } from "framer-motion";

const EASE_LUXURY = [0.16, 1, 0.3, 1] as const;

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, delay, ease: EASE_LUXURY },
  }),
};

const MILESTONES = [
  { target: 6, suffix: "+", label: "Years in Mumbai & Thane" },
  { target: 1000, suffix: "+", label: "Homes & Businesses Protected" },
];

const RANGE = [
  {
    title: "Invisible Grills",
    tagline: "Safety without blocking the view",
    href: "/services/invisible-grills",
    image: "/images/services/invisible-grills.webp",
  },
  {
    title: "Mosquito Nets",
    tagline: "Standard, pleated, sliding and honeycomb",
    href: "/services/mosquito-nets",
    image: "/images/services/mosquito-nets.webp",
  },
  {
    title: "PVC Folding Doors",
    tagline: "Smart partitions for flexible spaces",
    href: "/services/pvc-doors",
    image: "/images/services/pvc-doors.webp",
  },
];

const STEPS = [
  {
    title: "Free On-Site Measurement",
    detail:
      "We come to you and measure your exact windows, doors and openings, at no cost.",
  },
  {
    title: "Honest Advice",
    detail:
      "We tell you which solution actually fits your home and your space.",
  },
  {
    title: "Installed by Our Own Team",
    detail:
      "No subcontractors and no diluted quality control. Every installation is our own work.",
  },
];

const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Orchid+Tulip+Building+Jangid+Enclave+Kanakia+Road+Mira+Road+East+Thane+401107";

const WHATSAPP_URL =
  "https://wa.me/918755620718?text=Hi%2C%20I%27d%20like%20a%20free%20measurement%20for%20my%20home.";

export default function AboutContent() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 1], [0.3, 0.9]);

  return (
    <>
      {/* Parallax hero image */}
      <section
        ref={heroRef}
        className="relative flex h-[75vh] min-h-[520px] items-end overflow-hidden"
      >
        <motion.div style={{ y: imageY }} className="absolute inset-0 h-[130%] w-full">
          <Image
            src="/images/about-installer.webp"
            alt="Arsh Enterprises installation work"
            fill
            sizes="100vw"
            priority
            className="object-cover"
          />
        </motion.div>
        <motion.div
          style={{ opacity: overlayOpacity }}
          className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/10"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/60 via-transparent to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-16">
          <motion.p
            initial="hidden"
            animate="visible"
            custom={0.1}
            variants={fadeUp}
            className="mb-4 text-sm font-medium tracking-[0.25em] text-accent-gold"
          >
            OUR STORY
          </motion.p>
          <h1 className="max-w-3xl font-display text-4xl font-medium leading-[1.05] text-text-primary md:text-6xl">
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: "100%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.9, delay: 0.25, ease: EASE_LUXURY }}
                className="block"
              >
                Six Years of Protecting
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-1">
              <motion.span
                initial={{ y: "100%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.9, delay: 0.4, ease: EASE_LUXURY }}
                className="shimmer-text block italic"
              >
                What Matters Most
              </motion.span>
            </span>
          </h1>
          <motion.p
            initial="hidden"
            animate="visible"
            custom={0.7}
            variants={fadeUp}
            className="mt-6 max-w-xl text-lg leading-relaxed text-text-secondary"
          >
            From high-rise apartments in Mira Road to offices and hotels, we
            protect homes without ruining the view.
          </motion.p>
        </div>
      </section>

      {/* Milestone stat strip, count-up animated */}
      <section className="border-y border-border bg-surface px-6 py-10">
        <div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-3">
          {MILESTONES.map((m, i) => (
            <CountStat
              key={m.label}
              target={m.target}
              suffix={m.suffix}
              label={m.label}
              delay={i * 0.15}
            />
          ))}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.7, delay: 0.3, ease: EASE_LUXURY }}
            className="text-center sm:text-left"
          >
            <p className="font-display text-3xl font-semibold text-accent-gold">
              SS 316
            </p>
            <p className="mt-1 text-sm text-text-secondary">
              Marine-Grade Standard, Always
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story, asymmetric editorial layout with mouse-tilt quote card */}
      <section className="px-6 py-24 md:py-32">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-7 md:col-start-1">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, ease: EASE_LUXURY }}
              className="mb-8 flex items-center gap-4"
            >
              <span className="h-px w-12 bg-accent-gold/60" />
              <span className="text-sm font-medium tracking-[0.25em] text-accent-gold">
                WHO WE ARE
              </span>
            </motion.div>
            <motion.p
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, ease: EASE_LUXURY }}
              className="font-display text-2xl leading-snug text-text-primary md:text-3xl"
            >
              Arsh Enterprises started with a simple promise: protect homes
              without ruining the view.
            </motion.p>
            {[
              "For 6 years, we've served residential and commercial clients across Mumbai & Thane — from high-rise apartments in Mira Road to offices and hotels that need smart, safe, beautiful solutions.",
              "Today, we've installed across 1000+ homes and businesses, offering a full range that includes standard, pleated, sliding window, and honeycomb mosquito nets, invisible grills, and PVC folding partition doors — each matched to the customer's exact window, door, and space.",
              "We're based in Mira Road East, and we service Mumbai & Thane directly — no subcontractors, no diluted quality control. Every installation is our own work, backed by free on-site measurement and honest advice about which solution actually fits your home.",
            ].map((text, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{
                  duration: 0.8,
                  delay: 0.1 * (i + 1),
                  ease: EASE_LUXURY,
                }}
                className="mt-6 text-lg leading-relaxed text-text-secondary"
              >
                {text}
              </motion.p>
            ))}
          </div>

          <div className="md:col-span-4 md:col-start-9">
            <TiltQuoteCard />
          </div>
        </div>
      </section>

      {/* What we install, image cards linking to service pages */}
      <section className="relative overflow-hidden bg-surface-alt px-6 py-24 md:py-32">
        <div className="pointer-events-none absolute -left-20 -top-20 h-96 w-96 rounded-full bg-accent-gold/[0.06] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-20 h-[28rem] w-[28rem] rounded-full bg-accent-gold/[0.05] blur-3xl" />
        <div className="film-grain pointer-events-none absolute inset-0 opacity-[0.03]" />

        <div className="relative mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: EASE_LUXURY }}
            className="mb-14 max-w-2xl"
          >
            <p className="mb-4 text-sm font-medium tracking-[0.2em] text-accent-gold">
              WHAT WE INSTALL
            </p>
            <h2 className="font-display text-3xl font-medium leading-tight text-text-primary md:text-4xl">
              Protection That Fits Your{" "}
              <span className="italic text-accent-gold">Space</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6">
            {RANGE.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, delay: i * 0.1, ease: EASE_LUXURY }}
              >
                <Link
                  href={item.href}
                  className="group relative block aspect-[4/5] overflow-hidden rounded-2xl border border-accent-gold/15 transition-colors duration-300 hover:border-accent-gold/40"
                >
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-luxury group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3 md:p-6">
                    <h3 className="font-display text-xl text-text-primary">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-text-secondary">
                      {item.tagline}
                    </p>
                    <p className="mt-4 text-xs font-medium tracking-[0.2em] text-accent-gold transition-transform duration-300 group-hover:translate-x-1">
                      EXPLORE &rarr;
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How we work */}
      <section className="px-6 py-24 md:py-32">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: EASE_LUXURY }}
            className="mb-16 max-w-2xl"
          >
            <p className="mb-4 text-sm font-medium tracking-[0.2em] text-accent-gold">
              HOW WE WORK
            </p>
            <h2 className="font-display text-3xl font-medium leading-tight text-text-primary md:text-4xl">
              Simple, Honest,{" "}
              <span className="italic text-accent-gold">Done Right</span>
            </h2>
          </motion.div>

          <div className="relative grid gap-12 md:grid-cols-3 md:gap-8">
            <div className="pointer-events-none absolute left-0 right-0 top-6 hidden h-px bg-gradient-to-r from-transparent via-accent-gold/30 to-transparent md:block" />
            {STEPS.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, delay: i * 0.12, ease: EASE_LUXURY }}
                className="relative"
              >
                <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-accent-gold/40 bg-background font-display text-lg text-accent-gold">
                  {i + 1}
                </div>
                <h3 className="mt-6 font-display text-xl text-text-primary">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-xs text-base leading-relaxed text-text-secondary">
                  {step.detail}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Visit us */}
      <section className="relative overflow-hidden bg-surface-alt px-6 py-24 md:py-32">
        <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-accent-gold/[0.05] blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2 md:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: EASE_LUXURY }}
          >
            <p className="mb-4 text-sm font-medium tracking-[0.2em] text-accent-gold">
              VISIT US
            </p>
            <h2 className="font-display text-3xl font-medium leading-tight text-text-primary md:text-4xl">
              Based in Mira Road East.{" "}
              <span className="italic text-accent-gold">
                Serving Mumbai &amp; Thane.
              </span>
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-text-secondary">
              We work directly across Mumbai &amp; Thane. Drop by our shop or
              message us on WhatsApp for a free measurement.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, delay: 0.1, ease: EASE_LUXURY }}
            className="glass-panel p-8 md:p-10"
          >
            <p className="text-xs font-medium tracking-[0.2em] text-accent-gold">
              ADDRESS
            </p>
            <p className="mt-3 text-base leading-relaxed text-text-primary">
              Shop No. 13A, Orchid Tulip Building, Jangid Enclave, Kanakia
              Road, Mira Road East, Thane, Mumbai &mdash; 401107
            </p>

            <div className="my-6 h-px bg-accent-gold/15" />

            <p className="text-xs font-medium tracking-[0.2em] text-accent-gold">
              WHATSAPP
            </p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-base text-text-primary transition-colors duration-300 hover:text-accent-gold"
            >
              +91 87556 20718
            </a>

            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 block rounded-sm border border-accent-gold/40 px-6 py-3 text-center text-sm font-semibold text-accent-gold transition-colors duration-300 hover:bg-accent-gold/10"
            >
              Open in Google Maps
            </a>
          </motion.div>
        </div>
      </section>

      {/* Closing CTA */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8, ease: EASE_LUXURY }}
        className="relative overflow-hidden px-6 py-24 text-center md:py-32"
      >
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-gold/[0.07] blur-3xl" />
        <div className="relative">
          <h2 className="mx-auto max-w-2xl font-display text-3xl font-medium leading-tight text-text-primary md:text-4xl">
            Ready to Protect Your Home{" "}
            <span className="italic text-accent-gold">
              Without Compromising the View?
            </span>
          </h2>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="gold-gradient rounded-sm px-10 py-4 text-sm font-semibold text-background transition-transform duration-300 ease-luxury hover:-translate-y-0.5"
            >
              Get Free Measurement
            </a>
            <Link
              href="/gallery"
              className="rounded-sm border border-accent-gold/40 px-10 py-4 text-sm font-semibold text-accent-gold transition-colors duration-300 hover:bg-accent-gold/10"
            >
              See Our Work
            </Link>
          </div>
        </div>
      </motion.section>
    </>
  );
}

function CountStat({
  target,
  suffix,
  label,
  delay,
}: {
  target: number;
  suffix: string;
  label: string;
  delay: number;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const timeout = setTimeout(() => {
      const duration = 1200;
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setCount(Math.round(eased * target));
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, delay * 1000);
    return () => clearTimeout(timeout);
  }, [inView, delay, target]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: EASE_LUXURY }}
      className="text-center sm:text-left"
    >
      <p className="font-display text-3xl font-semibold text-accent-gold">
        {count}
        {suffix}
      </p>
      <p className="mt-1 text-sm text-text-secondary">{label}</p>
    </motion.div>
  );
}

function TiltQuoteCard() {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: py * -6, y: px * 6 });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: EASE_LUXURY }}
      className="md:sticky md:top-32"
      style={{ perspective: 800 }}
    >
      <motion.div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={() => setTilt({ x: 0, y: 0 })}
        animate={{ rotateX: tilt.x, rotateY: tilt.y }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        style={{ transformStyle: "preserve-3d" }}
        className="glass-panel stat-card px-8 py-10"
      >
        <p className="font-display text-lg italic text-accent-gold">
          &ldquo;What sets us apart isn&apos;t marketing — it&apos;s
          materials.&rdquo;
        </p>
        <p className="mt-4 text-sm leading-relaxed text-text-secondary">
          Every invisible grill, mosquito net, and PVC folding door we
          install uses marine-grade SS 316 stainless steel — the same grade
          used in coastal and marine environments. Mumbai&apos;s humidity
          destroys anything less within a few years. Most local
          fabricators use SS 304 or galvanized steel to cut costs. We
          don&apos;t.
        </p>
      </motion.div>
    </motion.div>
  );
}