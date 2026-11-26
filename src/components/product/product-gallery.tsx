"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import type { EditorialPhoto } from "@/data/mock/editorial";

export function ProductGallery({
  image,
  alt,
  position,
  editorialPhoto,
  gallery,
}: {
  image: string;
  alt: string;
  position?: string;
  editorialPhoto?: EditorialPhoto;
  gallery?: { src: string; alt: string }[];
}) {
  const [active, setActive] = useState(0);
  const pointerStart = useRef<{ id: number; x: number; y: number } | null>(null);
  const frames = [
    { image, alt, position, label: "Общий вид", crop: false },
    ...(gallery?.length
      ? gallery.map((photo, index) => ({
          image: photo.src,
          alt: photo.alt,
          label: `Фото ${index + 2}`,
          crop: false,
          position: undefined,
        }))
      : [
          {
            image,
            alt: `${alt} — увеличенный фрагмент`,
            position,
            label: "Увеличенный фрагмент",
            crop: true,
          },
        ]),
    ...(editorialPhoto ? [{ ...editorialPhoto, label: "Кадр из кампании", crop: false }] : []),
  ];
  const frame = frames[active];
  const caption = `${frame.label} · ${active + 1} / ${frames.length}`;
  const change = (direction: number) =>
    setActive((current) => (current + direction + frames.length) % frames.length);

  function handleArrowKey(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    change(event.key === "ArrowRight" ? 1 : -1);
  }

  const swipeHandlers = {
    onPointerDown(event: PointerEvent<HTMLDivElement>) {
      if (event.pointerType !== "touch" || !event.isPrimary) return;
      if (event.target instanceof Element && event.target.closest("button")) return;
      pointerStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    },
    onPointerCancel(event: PointerEvent<HTMLDivElement>) {
      if (pointerStart.current?.id === event.pointerId) pointerStart.current = null;
    },
    onPointerUp(event: PointerEvent<HTMLDivElement>) {
      const start = pointerStart.current;
      if (start?.id !== event.pointerId) return;
      pointerStart.current = null;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) change(dx < 0 ? 1 : -1);
    },
  };

  return (
    <div className="product-gallery" onKeyDown={handleArrowKey}>
      <Dialog>
        <div
          className="gallery-main"
          role="region"
          aria-label="Фотографии товара. Используйте стрелки для просмотра"
          aria-roledescription="карусель"
          tabIndex={0}
          {...swipeHandlers}
        >
          <Image
            key={frame.label}
            src={frame.image}
            alt={frame.alt}
            fill
            sizes="(max-width: 1023px) 95vw, 50vw"
            loading="eager"
            fetchPriority={active === 0 ? "high" : "auto"}
            data-entering={active !== 0 || undefined}
            className={frame.crop ? "gallery-detail" : undefined}
            style={{ objectPosition: frame.position }}
            unoptimized={frame.image.startsWith("/catalog-media/")}
          />
          <span className="gallery-count" role="status">
            {caption}
          </span>
          <DialogTrigger asChild>
            <button className="icon-button gallery-zoom" aria-label="Увеличить фотографию">
              <Expand size={18} strokeWidth={1.3} />
            </button>
          </DialogTrigger>
        </div>
        <DialogContent title="Рассмотреть ближе" className="zoom-dialog">
          <div className="zoom-image" {...swipeHandlers}>
            <Image
              src={frame.image}
              alt={frame.alt}
              fill
              sizes="(max-width: 904px) calc(100vw - 56px), 848px"
              loading="eager"
              className={frame.crop ? "gallery-detail" : undefined}
              unoptimized={frame.image.startsWith("/catalog-media/")}
            />
          </div>
          <div className="zoom-navigation">
            <span role="status">{caption}</span>
            <GalleryArrows onChange={change} />
          </div>
        </DialogContent>
      </Dialog>
      <div className="gallery-navigation">
        <div className="gallery-thumbnails">
          {frames.map((item, index) => (
            <button
              key={item.label}
              className="gallery-thumbnail"
              aria-label={item.label}
              aria-pressed={active === index}
              onClick={() => setActive(index)}
            >
              <Image
                src={item.image}
                alt=""
                fill
                sizes="64px"
                className={item.crop ? "gallery-detail" : undefined}
                style={{ objectPosition: item.position }}
                unoptimized={item.image.startsWith("/catalog-media/")}
              />
            </button>
          ))}
        </div>
        <GalleryArrows onChange={change} />
      </div>
    </div>
  );
}

function GalleryArrows({ onChange }: { onChange: (direction: number) => void }) {
  return (
    <div className="gallery-arrows">
      <button
        type="button"
        className="icon-button"
        onClick={() => onChange(-1)}
        aria-label="Предыдущая фотография"
      >
        <ChevronLeft size={20} strokeWidth={1.3} />
      </button>
      <button
        type="button"
        className="icon-button"
        onClick={() => onChange(1)}
        aria-label="Следующая фотография"
      >
        <ChevronRight size={20} strokeWidth={1.3} />
      </button>
    </div>
  );
}
