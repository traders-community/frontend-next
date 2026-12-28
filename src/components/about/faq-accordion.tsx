"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { RiArrowDownSLine } from "@remixicon/react";
import { cn } from "@/lib/utils";
import { accordionVariants } from "@/lib/motion";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    id: "faq-1",
    question: "What is Trader’s Community?",
    answer:
      "Trader’s Community is an independent financial education platform that publishes educational articles, company-learning resources, market explainers and structured learning material for individuals interested in financial markets.",
  },
  {
    id: "faq-2",
    question: "Who can use Trader’s Community?",
    answer:
      "Our resources are designed for individuals at different stages of their financial learning journey from those exploring basic financial concepts to readers looking to understand company performance, derivatives and global markets in greater depth.",
  },
  {
    id: "faq-3",
    question: "What makes Trader’s Community different?",
    answer:
      "We aim to bridge the gap between basic financial knowledge and deeper market understanding.\n\nOur resources combine foundational learning, quarterly company articles, financial concepts, derivatives education and explanations of relevant economic developments in one learning environment.",
  },
  {
    id: "faq-4",
    question: "What is the Nifty 500 quarterly company-learning series?",
    answer:
      "It is an educational article series covering companies within the Nifty 500 universe.\n\nThe articles explain reported quarterly performance, business developments, financial metrics, cash-flow concepts and management commentary. Coverage follows a rolling sequence of the latest available quarters and is updated as new information becomes available.",
  },
  {
    id: "faq-5",
    question: "Are the company articles investment recommendations?",
    answer:
      "No. The company-learning articles are intended to explain publicly available business and financial information for educational understanding.\n\nThey should not be treated as personalised investment advice, a buy/sell recommendation or a guarantee of future performance. Readers should independently evaluate information before making financial decisions.",
  },
  {
    id: "faq-6",
    question: "Are all resources free?",
    answer:
      "Trader’s Community offers free educational articles and other resources, alongside selected paid courses and digital learning products and workshops\n\nThe access conditions, features and pricing of paid products are displayed on their respective product pages.",
  },
  {
    id: "faq-7",
    question: "What is the Trade 2 Trade Learning Program?",
    answer:
      "It is our structured educational offering covering selected areas of financial markets, including Futures & Options and Forex-related market concepts.\n\nIt provides organised learning resources, topic-based material and digital educational products as made available through the platform.",
  },
  {
    id: "faq-8",
    question: "What can I learn through the Futures & Options section?",
    answer:
      "You can explore futures and options fundamentals, contract specifications, options pricing, Greeks, volatility, strategies, hedging, settlement and risk-management concepts.\n\nThe content is designed to explain the mechanics and risks of derivatives.",
  },
  {
    id: "faq-9",
    question: "What can I learn through the Forex section?",
    answer:
      "The Forex learning section explains currency markets, exchange-rate concepts, global economic factors, gold-market terminology, selected global instruments and the risks associated with leveraged products.\n\nIt is educational content, not an invitation to use unauthorised trading platforms or transact in products prohibited under applicable Indian law.",
  },
  {
    id: "faq-10",
    question: "Does Trader’s Community provide guaranteed returns?",
    answer:
      "No. Financial markets involve risk, and no educational resource can guarantee profits or eliminate the possibility of losses.\n\nWe do not promise fixed, assured or risk-free returns.",
  },
  {
    id: "faq-11",
    question: "Is Trader’s Community registered with SEBI or affiliated with NSE or BSE?",
    answer:
      "Trader’s Community does not claim to be sponsored, approved or endorsed by SEBI, NSE, BSE or any other stock exchange.\n\nTrader’s Community is not currently registered with SEBI as a Research Analyst or Investment Adviser. Educational content on this platform should not be interpreted as a regulated research or investment-advisory service.",
  },
  {
    id: "faq-12",
    question: "Does Trader’s Community provide personalised investment advice?",
    answer:
      "The educational resources described on this page are not personalised to an individual’s financial position, investment objectives or risk profile.\n\nReaders are responsible for their own financial decisions and should seek advice from appropriately authorised professionals where required.",
  },
  {
    id: "faq-13",
    question: "Can I rely on the articles as the only source for an investment decision?",
    answer:
      "No. Articles are educational resources and may not contain every factor relevant to a particular financial decision.\n\nReaders should consult original company disclosures, exchange filings, regulatory publications and other reliable sources before making decisions.",
  },
  {
    id: "faq-14",
    question: "How frequently is the content updated?",
    answer:
      "Content is published and updated as relevant educational material and information become available. Quarterly company articles are organised around reported financial quarters. Readers should check each article’s publication date and reporting period.",
  },
  {
    id: "faq-15",
    question: "How can I access paid learning products?",
    answer:
      "You can explore the available learning products through the Courses or Learning section of the website. Product-specific details, pricing, access duration and terms are provided on the relevant product pages.",
  },
];

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>("faq-1");

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="w-full flex flex-col gap-3">
      {faqs.map((faq) => {
        const isOpen = openId === faq.id;

        return (
          <div
            key={faq.id}
            className={cn(
              "rounded-2xl border transition-colors duration-200 overflow-hidden",
              isOpen
                ? "border-primary/50 bg-card/95 shadow-md shadow-primary/5"
                : "border-border/80 bg-card/60 hover:border-border hover:bg-card/80"
            )}
          >
            <motion.button
              type="button"
              whileTap={{ scale: 0.99 }}
              onClick={() => toggle(faq.id)}
              aria-expanded={isOpen}
              aria-controls={`${faq.id}-content`}
              className="w-full flex items-center justify-between gap-4 p-4 sm:p-5 text-left select-none cursor-pointer"
            >
              <span className="font-semibold text-sm sm:text-base text-foreground leading-snug">
                {faq.question}
              </span>
              <div
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-surface transition-transform duration-300 ease-in-out",
                  isOpen
                    ? "rotate-180 border-primary/40 text-primary"
                    : "text-muted-foreground"
                )}
              >
                <RiArrowDownSLine className="h-4 w-4" />
              </div>
            </motion.button>

            {/* Smooth Motion Accordion Physics Animation */}
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`${faq.id}-content`}
                  role="region"
                  key="faq-content"
                  variants={accordionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0">
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed border-t border-border/50 pt-3 whitespace-pre-line">
                      {faq.answer}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export default FaqAccordion;
