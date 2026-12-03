import Hero from "@/components/Hero";
import RentalSection from "@/components/RentalSection";
import PricingSection from "@/components/PricingSection";
import GallerySection from "@/components/GallerySection";
import ContactSection from "@/components/ContactSection";

export default function Home() {
  return (
    <main>
      <Hero />
      <RentalSection />
      <PricingSection />
      <GallerySection />
      <ContactSection />
    </main>
  );
}
