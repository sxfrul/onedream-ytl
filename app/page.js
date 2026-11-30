// ==========================================================================
// The landing page. It simply puts the sections in order — each section
// (header, footer) is added around every page automatically by
// app/layout.js, so future pages stay this short too.
// ==========================================================================

import HeroCarousel from "@/components/HeroCarousel";
import CategoryTiles from "@/components/CategoryTiles";
import Promotions from "@/components/Promotions";
import FeaturedProducts from "@/components/FeaturedProducts";

export default function HomePage() {
  return (
    <>
      <HeroCarousel />
      <CategoryTiles />
      <Promotions />
      <FeaturedProducts />
    </>
  );
}
