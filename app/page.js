// ==========================================================================
// The landing page. It simply puts the sections in order - each section
// (header, footer) is added around every page automatically by
// app/layout.js, so future pages stay this short too.
//
// The hero banners are fetched here (server-side) so the first paint has
// them. When no banners exist yet - or the database is unreachable - the
// carousel falls back to the static slides in data/heroSlides.js.
// ==========================================================================

import HeroCarousel from "@/components/HeroCarousel";
import CategoryTiles from "@/components/CategoryTiles";
import Promotions from "@/components/Promotions";
import FeaturedProducts from "@/components/FeaturedProducts";
import { getActiveBanners } from "@/lib/products";

export default async function HomePage() {
  const banners = await getActiveBanners();

  return (
    <>
      <HeroCarousel banners={banners} />
      <CategoryTiles />
      <Promotions />
      <FeaturedProducts />
    </>
  );
}
