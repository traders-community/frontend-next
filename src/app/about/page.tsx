import React from "react";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { constructMetadata } from "@/lib/seo/metadata";
import { FaqAccordion } from "@/components/about/faq-accordion";
import { FadeIn } from "@/components/motion";
import { RiArrowRightLine, RiArticleLine, RiCompass3Line } from "@remixicon/react";

export const metadata: Metadata = constructMetadata({
  title: "About Us",
  description:
    "Trader’s Community is a financial education and market research brand dedicated to helping traders and investors enhance their understanding of the Indian stock market.",
  canonicalUrl: "/about",
});

export default function AboutPage() {
  return (
    <div className="w-full min-h-screen py-10 sm:py-16">
      {/* Main Container - Aligned with Sticky Navbar Width */}
      <div className="w-full max-w-4xl lg:max-w-5xl mx-auto px-4 sm:px-6 flex flex-col gap-16 sm:gap-24">

        {/* ========================================================================= */}
        {/* HERO / BRAND STORY */}
        {/* ========================================================================= */}
        <FadeIn direction="up" distance={20} duration={0.48}>
          <section aria-labelledby="about-title" className="flex flex-col pt-2">
            <span className="text-xs sm:text-sm font-semibold text-primary uppercase tracking-widest mb-3">
              LEARN. ADAPT. EXECUTE.
            </span>

            <h1
              id="about-title"
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight text-balance leading-[1.18] max-w-4xl"
            >
              Making Financial Markets Easier to Understand.
            </h1>

            <div className="mt-8 text-base sm:text-lg text-muted-foreground leading-relaxed space-y-5 max-w-4xl">
              <p>
                <strong className="text-foreground font-semibold">Trader’s Community</strong> is an independent financial education platform built for individuals who want to understand financial markets beyond the basics.
              </p>
              <p>
                From foundational concepts to company-level financial learning, quarterly business updates, derivatives education and global market developments, we bring structured learning resources together in one place.
              </p>
              <p>
                Our objective is to make financial knowledge easier to access, understand and apply helping learners move beyond scattered information and develop a more informed understanding of the markets.
              </p>
              <p className="text-sm sm:text-base text-foreground/80">
                Less noise. Better understanding. More informed decisions.
              </p>
            </div>
          </section>
        </FadeIn>

        {/* ========================================================================= */}
        {/* VISION & MISSION (Clean Editorial Columns, No Heavy Boxes) */}
        {/* ========================================================================= */}
        <FadeIn direction="up" distance={20} duration={0.48}>
          <section
            aria-label="Vision and Mission"
            className="border-t border-border/60 pt-12 sm:pt-16 grid grid-cols-1 md:grid-cols-2 gap-10 sm:gap-14"
          >
            {/* Vision */}
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-primary uppercase tracking-wider mb-2.5">
                Our Vision
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4 leading-tight">
                An informed, analytical trading community.
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                To build a community of retail traders and investors across India who approach the market with objective data, independent research, and disciplined risk management.
              </p>
            </div>

            {/* Mission */}
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-primary uppercase tracking-wider mb-2.5">
                Our Mission
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4 leading-tight">
                Accessible research and clear concepts.
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                To make institutional-quality research on Nifty 500 companies openly accessible, while providing structured derivatives education that demystifies market mechanics for every learner.
              </p>
            </div>
          </section>
        </FadeIn>

        {/* ========================================================================= */}
        {/* FREQUENTLY ASKED QUESTIONS */}
        {/* ========================================================================= */}
        <FadeIn direction="up" distance={20} duration={0.48}>
          <section aria-labelledby="faq-title" className="border-t border-border/60 pt-12 sm:pt-16">
            <div className="mb-8">
              <span className="text-xs font-semibold text-primary uppercase tracking-wider mb-2 block">
                FAQs
              </span>
              <h2 id="faq-title" className="text-2xl sm:text-3xl font-bold text-foreground">
                Frequently Asked Questions.
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Find answers about our educational resources, learning programs and approach to financial-market information.
              </p>
            </div>

            <FaqAccordion />
          </section>
        </FadeIn>

        {/* ========================================================================= */}
        {/* CTA IN ROUNDED BOX */}
        {/* ========================================================================= */}
        <FadeIn direction="up" distance={20} duration={0.48}>
          <section aria-label="Explore research" className="pb-6 sm:pb-12">
            <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-card/80 backdrop-blur-md px-5 py-10 sm:px-12 sm:py-14 shadow-lg shadow-black/5 dark:shadow-black/25">
              {/* Subtle ambient glow */}
              <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-56 w-96 rounded-full bg-primary/10 blur-3xl" />

              <div className="relative z-10 mx-auto text-center space-y-4">
                <h2 className="text-2xl sm:text-4xl lg:text-[2rem] font-extrabold text-foreground tracking-tight leading-tight text-balance">
                  Your Financial Learning Journey Deserves More Than Market Noise.
                </h2>

                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mx-auto max-w-2xl">
                  Whether you are beginning with financial-market fundamentals or exploring company performance, derivatives and global economic developments, Trader’s Community brings structured educational resources together to help you keep learning.
                </p>

                <p className="text-sm sm:text-base font-medium text-foreground/90 leading-relaxed">
                  Build your understanding one concept, one company and one market development at a time.
                </p>

                <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                  <Button href="/" variant="primary" size="md" className="w-full sm:w-auto">
                    <RiArticleLine className="h-4 w-4" />
                    <span>Explore Our Blogs</span>
                  </Button>

                  <Button href="/explore" variant="outline" size="md" className="w-full sm:w-auto">
                    <RiCompass3Line className="h-4 w-4" />
                    <span>Explore Learning Programs</span>
                    <RiArrowRightLine className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </FadeIn>

      </div>
    </div>
  );
}