import { readCatalogPhoto } from "@/features/admin/products";
import { adminIsSignedIn } from "@/lib/admin/auth";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9-]{36}$/.test(id)) return new Response(null, { status: 404 });
  const data =
    (await readCatalogPhoto(id, false)) ??
    ((await adminIsSignedIn()) ? await readCatalogPhoto(id, true) : undefined);
  const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
  if (!data) return new Response(null, { status: 404, headers });
  return new Response(Uint8Array.from(data), {
    headers: { ...headers, "Content-Type": "image/webp" },
  });
}
