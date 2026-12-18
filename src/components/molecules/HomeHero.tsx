"use client";

import { motion, useReducedMotion } from "motion/react";
import { JumbotronCta } from "@/components/organisms/JumbotronCta";

type HomeHeroProps = {
  slogan: string;
  description: string;
};

interface PhoneMockupProps {
  lightSrc: string;
  darkSrc: string;
  className?: string;
}

function PhoneMockup({ lightSrc, darkSrc, className }: PhoneMockupProps) {
  return (
    <figure
      className={`absolute aspect-[0.4614] rounded-[2.25rem] bg-slate-900 p-1.5 shadow-[0_2rem_4rem_-1.5rem_rgb(0_0_0/0.45)] ring-1 ring-black/10 ${className ?? ""}`}
    >
      <div className="h-full w-full overflow-hidden rounded-[1.85rem] bg-white dark:bg-slate-800">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="h-full w-full object-cover dark:hidden"
          src={lightSrc}
          alt="Mockup"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="hidden h-full w-full object-cover dark:block"
          src={darkSrc}
          alt="Mockup"
        />
      </div>
    </figure>
  );
}

export function HomeHero({ slogan, description }: HomeHeroProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-[#5bc15c] dark:bg-[#267528]">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgb(255_255_255/0.3),transparent_55%)]"
      />
      <div className="relative mx-auto grid max-w-[80rem] items-center gap-10 px-6 pt-12 sm:pt-16 lg:grid-cols-[1.15fr_1fr] lg:gap-6 lg:pt-0">
        <div className="flex flex-col items-center gap-6 text-center lg:items-start lg:py-24 lg:text-left">
          <h1 className="my-0 max-w-xl text-4xl leading-tight font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
            {slogan}
          </h1>
          <p className="my-0 max-w-lg text-base leading-relaxed text-white/90 sm:text-lg">
            {description}
          </p>
          <JumbotronCta />
        </div>
        <motion.div
          aria-hidden="true"
          className="relative mx-auto h-[19rem] w-full max-w-[22rem] sm:h-[24rem] sm:max-w-[26rem] lg:my-16 lg:h-[30rem] lg:max-w-[26rem]"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
        >
          <PhoneMockup
            lightSrc="/images/mockup/home-light.png"
            darkSrc="/images/mockup/home-dark.png"
            className="top-10 left-0 w-[47%] -rotate-6 lg:top-12"
          />
          <PhoneMockup
            lightSrc="/images/mockup/map-light.png"
            darkSrc="/images/mockup/map-dark.png"
            className="top-0 right-0 w-[52%] rotate-3"
          />
        </motion.div>
      </div>
    </section>
  );
}
