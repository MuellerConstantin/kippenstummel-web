import Image from "next/image";

interface PhoneMockupProps {
  lightSrc: string;
  darkSrc: string;
  /** The `sizes` of the screenshot, matching the width the frame renders at. */
  sizes: string;
  className?: string;
}

/**
 * The screenshots are taken at an iPhone's usable height (430 × 839 pt), so
 * the frame adds the status bar and home indicator around them instead of
 * letting the rounded screen corners clip the app.
 */
export function PhoneMockup({
  lightSrc,
  darkSrc,
  sizes,
  className,
}: PhoneMockupProps) {
  return (
    <figure
      className={`rounded-[2.3rem] bg-slate-700 p-[2%] shadow-[0_1.5rem_3rem_-1.5rem_rgb(0_0_0/0.4)] dark:bg-slate-950 ${className ?? ""}`}
    >
      <div className="relative flex aspect-[430/932] w-full flex-col overflow-hidden rounded-[2.1rem] bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
        <div className="flex h-[6.33%] shrink-0 items-center justify-center">
          <span className="h-[45%] w-[26%] rounded-full bg-slate-900/85 dark:bg-black" />
        </div>
        {/*
         * Both variants stay lazy: a lazy image that is hidden never enters the
         * viewport, so only the one for the active theme is downloaded.
         */}
        <div className="relative min-h-0 grow">
          <Image
            className="object-cover dark:hidden"
            src={lightSrc}
            alt="Mockup"
            fill
            sizes={sizes}
            loading="lazy"
          />
          <Image
            className="hidden object-cover dark:block"
            src={darkSrc}
            alt="Mockup"
            fill
            sizes={sizes}
            loading="lazy"
          />
        </div>
        <div className="flex h-[3.65%] shrink-0 items-center justify-center">
          <span className="h-[0.15rem] w-[34%] rounded-full bg-current opacity-30" />
        </div>
      </div>
    </figure>
  );
}
