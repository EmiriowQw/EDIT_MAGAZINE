import Image from "next/image";
export function BrandMark({ name, logo }: { name: string; logo: string }) {
  return logo ? (
    <Image
      src={logo}
      width={144}
      height={44}
      alt={name}
      className="brand-logo"
      unoptimized={logo.startsWith("/catalog-media/")}
    />
  ) : (
    <>{name}</>
  );
}
