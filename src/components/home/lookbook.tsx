"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { useState } from "react";
import { formatPrice } from "@/lib/utils";

export type Look = {
  title: string;
  image: string;
  alt: string;
  products: {
    slug: string;
    name: string;
    image: string;
    price: number;
    x: number;
    y: number;
  }[];
};

export function Lookbook({ looks }: { looks: Look[] }) {
  const [activeLook, setActiveLook] = useState(0);
  const [activePiece, setActivePiece] = useState(0);
  const look = looks[activeLook];
  const piece = look.products[activePiece];

  return (
    <section id="lookbook" className="lookbook" aria-labelledby="lookbook-title">
      <div className="container lookbook-inner">
        <div className="lookbook-header">
          <h2 id="lookbook-title">
            Вещи <em>из образа</em>
          </h2>
          <div className="lookbook-choices" role="group" aria-label="Выбрать образ">
            {looks.map((item, index) => (
              <button
                key={item.title}
                type="button"
                aria-pressed={activeLook === index}
                onClick={() => {
                  if (index === activeLook) return;
                  setActiveLook(index);
                  setActivePiece(0);
                }}
              >
                {item.title}
              </button>
            ))}
          </div>
        </div>
        <div className="lookbook-spread">
          <div className="lookbook-photo">
            <Image
              key={look.image}
              src={look.image}
              alt={look.alt}
              fill
              sizes="(max-width: 799px) 95vw, 60vw"
            />
            {look.products.map((item, index) => (
              <button
                key={item.slug}
                type="button"
                className="lookbook-spot"
                style={{ left: `${item.x}%`, top: `${item.y}%` }}
                aria-label={`Показать вещь: ${item.name}`}
                aria-pressed={activePiece === index}
                onClick={() => setActivePiece(index)}
              >
                <span>
                  <Plus size={18} strokeWidth={1.7} />
                </span>
              </button>
            ))}
          </div>
          <div className="lookbook-panel">
            <span className="lookbook-panel-label">Вещи в подборке</span>
            <div className="lookbook-pieces" role="group" aria-label="Вещи в подборке">
              {look.products.map((item, index) => (
                <button
                  key={item.slug}
                  type="button"
                  aria-pressed={activePiece === index}
                  onClick={() => setActivePiece(index)}
                >
                  {item.name}
                </button>
              ))}
            </div>
            <div className="lookbook-product" key={piece.slug}>
              <div className="lookbook-product-image">
                <Image
                  src={piece.image}
                  alt=""
                  fill
                  sizes="144px"
                  unoptimized={piece.image.startsWith("/catalog-media/")}
                />
              </div>
              <div>
                <p className="lookbook-price" aria-live="polite">
                  {formatPrice(piece.price)}
                </p>
                <Link
                  href={`/product/${piece.slug}`}
                  className="lookbook-product-link"
                  aria-label={`К товару: ${piece.name}`}
                >
                  К товару <ArrowRight size={16} />
                </Link>
              </div>
            </div>
            <p className="lookbook-disclosure">
              Кадр показывает сочетание. Фото модели вещи — в карточке.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
