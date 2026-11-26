"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import type { EditorialPhoto } from "@/data/mock/editorial";

export type CampaignSlide = EditorialPhoto & {
  title: string;
  emphasis: string;
  name: string;
  description: string;
  href: string;
};

export function CampaignSlider({
  slides,
  hasLookbook,
  brandName,
}: {
  slides: CampaignSlide[];
  hasLookbook: boolean;
  brandName: string;
}) {
  const [active, setActive] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const slide = slides[active];
  const step = (direction: number) =>
    setActive((index) => (index + direction + slides.length) % slides.length);

  return (
    <section
      className="edition-hero"
      aria-label={`Кампании ${brandName}`}
      aria-roledescription="карусель"
      onKeyDown={(event) => {
        if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        step(event.key === "ArrowRight" ? 1 : -1);
      }}
    >
      <div
        className="edition-stage"
        onPointerDown={(event) => {
          if (event.pointerType === "touch") start.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
        onPointerUp={(event) => {
          const origin = start.current;
          start.current = null;
          if (!origin) return;
          const dx = event.clientX - origin.x;
          const dy = event.clientY - origin.y;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
        }}
      >
        <div
          key={slide.image}
          className="hero-image edition-photo"
          data-entering={active !== 0 || undefined}
        >
          <Image
            src={slide.image}
            alt={slide.alt}
            fill
            sizes="100vw"
            loading="eager"
            fetchPriority={active === 0 ? "high" : "auto"}
            style={{ objectPosition: slide.position }}
            unoptimized={slide.image.startsWith("/catalog-media/")}
            draggable={false}
          />
        </div>
        <div className="edition-shade" />
        <div className="container edition-copy">
          <span className="eyebrow">Осень / Зима 2026</span>
          <div className="edition-words" key={slide.title}>
            <h1>
              {slide.title}
              <br />
              <em>{slide.emphasis}</em>
            </h1>
            <p>{slide.description}</p>
          </div>
          <div className="edition-actions">
            <Link className="edition-primary" href={slide.href}>
              Смотреть коллекцию <ArrowRight size={17} />
            </Link>
            {hasLookbook && (
              <a className="edition-secondary" href="#lookbook">
                Лукбук <ArrowDownRight size={15} />
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="edition-navigation">
        <div className="edition-choices" role="group" aria-label="Выбрать кампанию">
          {slides.map((item, index) => (
            <button
              className="edition-choice"
              key={item.href}
              type="button"
              aria-pressed={active === index}
              onClick={() => setActive(index)}
            >
              <span className="edition-choice-photo" aria-hidden="true">
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="42px"
                  style={{ objectPosition: item.position }}
                  unoptimized={item.image.startsWith("/catalog-media/")}
                />
              </span>
              <span>{item.name}</span>
            </button>
          ))}
        </div>
        <p className="sr-only" role="status">
          {slide.name}, {active + 1} из {slides.length}
        </p>
      </div>
    </section>
  );
}
