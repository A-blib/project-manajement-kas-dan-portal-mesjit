import AboutSection from "./AboutSection";
import ActivitiesSection from "./ActivitiesSection";
import BannerSection from "./BannerSection";
import CashTransparencySection from "./CashTransparencySection";
import Footer from "./Footer";
import GallerySection from "./GallerySection";
import HeroSection from "./HeroSection";
import Navbar from "./Navbar";
import PrayerScheduleSection from "./PrayerScheduleSection";
import QuickInfoSection from "./QuickInfoSection";

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f8fafc] text-[#0f172a]">
      <Navbar />
      <HeroSection />
      <BannerSection />
      <QuickInfoSection />
      <PrayerScheduleSection />
      <ActivitiesSection />
      <CashTransparencySection />
      <GallerySection />
      <AboutSection />
      <Footer />
    </main>
  );
}
