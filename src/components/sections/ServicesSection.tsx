'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { servicesData } from '@/data/siteData';
import RunningPillBadge from '../ui/RunningPillBadge';
import FadeIn from '../animation/FadeIn';

export default function ServicesSection() {
  const baseServices =
    servicesData.length >= 4
      ? servicesData
      : [...servicesData, ...servicesData];
  const marqueeServices = [...baseServices, ...baseServices];

  return (
    <section
      id="services"
      className="relative z-10 w-full overflow-hidden bg-slate-50/60 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {/* =========================
            HEADER
        ========================= */}
        <FadeIn direction="up" className="mb-12 space-y-4 text-center sm:text-left sm:mb-14 lg:mb-16">
          <div className="flex justify-center sm:justify-start">
            <RunningPillBadge text="Our Services" />
          </div>

          <h2 className="text-3xl font-extrabold leading-[1.12] tracking-tight text-[#29247c] sm:text-4xl lg:text-[44px] xl:text-5xl">
            Our services
          </h2>
        </FadeIn>
      </div>

      {/* =========================
          CONTINUOUS HORIZONTAL MARQUEE (Matching Our Banking Partners)
      ========================= */}
      <div className="w-full overflow-hidden py-4">
        <div
          className="flex w-max items-stretch gap-6 pr-6 lg:gap-8 lg:pr-8 animate-marquee hover:[animation-play-state:paused]"
          style={{ animationDuration: '32s' }}
        >
          {marqueeServices.map((service, index) => (
            <article
              key={`${service.id}-${index}`}
              className="
                group
                relative
                w-[320px]
                sm:w-[370px]
                lg:w-[410px]
                shrink-0
                flex
                flex-col
                justify-between
                overflow-hidden
                rounded-[28px]
                p-5
                sm:p-6
                bg-white
                text-slate-900
                border
                border-slate-200/90
                shadow-xs
                hover:bg-[#29247c]
                hover:border-[#29247c]
                hover:-translate-y-1.5
                hover:shadow-[0_22px_55px_rgba(41,36,124,0.32)]
                transition-all
                duration-500
              "
            >
              <div>
                {/* Top Image */}
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-slate-100">
                  <Image
                    src={service.image}
                    alt={service.title}
                    fill
                    sizes="(max-width: 768px) 320px, 410px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>

                {/* Title & Description */}
                <div className="mt-5 space-y-3">
                  <h3 className="text-2xl font-extrabold leading-tight tracking-tight text-[#29247c] group-hover:text-white transition-colors duration-500">
                    {service.title}
                  </h3>

                  <div className="h-px w-full bg-slate-200 group-hover:bg-white/20 transition-colors duration-500" />

                  <p className="text-sm font-normal leading-relaxed text-slate-600 group-hover:text-slate-200 transition-colors duration-500 line-clamp-4">
                    {service.description}
                  </p>
                </div>
              </div>

              {/* Bottom-Right Arrow Link */}
              <div className="mt-5 flex items-center justify-between pt-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 group-hover:text-white/75 transition-colors duration-500">
                  Explore Service
                </span>
                <Link
                  href={(service as any).href || '/contact-us'}
                  aria-label={`Explore ${service.title}`}
                  className="
                    flex
                    h-11
                    w-11
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-slate-100
                    text-[#29247c]
                    shadow-xs
                    group-hover:bg-white
                    group-hover:text-[#29247c]
                    group-hover:shadow-md
                    transition-all
                    duration-500
                    hover:scale-110
                  "
                >
                  <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
