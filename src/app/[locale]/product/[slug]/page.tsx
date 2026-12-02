import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { PRODUCTS } from "@/data/products";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    PRODUCTS.map((product) => ({
      locale,
      slug: product.slug,
    }))
  );
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const product = PRODUCTS.find((p) => p.slug === slug);
  if (!product) {
    notFound();
  }

  const bundleProducts = PRODUCTS.filter(
    (p) => p.id !== product.id && p.inStock && p.category !== product.category
  ).slice(0, 2);

  return (
    <ProductDetailClient product={product} bundleProducts={bundleProducts} />
  );
}
