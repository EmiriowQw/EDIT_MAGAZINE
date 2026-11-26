import Link from "next/link";

export function SectionHeading({
  title,
  eyebrow,
  href,
  linkText,
}: {
  title: string;
  eyebrow?: string;
  href?: string;
  linkText?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
      </div>
      {href && (
        <Link className="text-link" href={href}>
          {linkText || "Смотреть всё"}
        </Link>
      )}
    </div>
  );
}
