import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { AuthProvider } from "./hooks/useAuth";
import { AtmosphereProvider } from "./hooks/useThemeAtmosphere";
import { BrandLoader } from "./animations/BrandLoader";
import { CursorGlow } from "./animations/CursorGlow";
import { DynamicAtmosphere } from "./animations/DynamicAtmosphere";
import { PromoBannerBar } from "./components/PromoBannerBar";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { FloatingWhatsApp } from "./components/FloatingWhatsApp";
import { HomePage } from "./pages/HomePage";
import { FleetPage } from "./pages/FleetPage";
import { VehicleDetailPage } from "./pages/VehicleDetailPage";
import { BookingPage } from "./pages/BookingPage";
import { TrackBookingPage } from "./pages/TrackBookingPage";
import { ContactPage } from "./pages/ContactPage";
import { AdminPage } from "./pages/AdminPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AtmosphereProvider>
        <AuthProvider>
          <BrowserRouter>
            <ScrollToTop />
            <BrandLoader />
            <DynamicAtmosphere />
            <CursorGlow />
            <div className="relative z-10 flex min-h-screen flex-col bg-transparent text-slate-100">
              <PromoBannerBar />
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/fleet" element={<FleetPage />} />
                  <Route path="/fleet/:slug" element={<VehicleDetailPage />} />
                  <Route path="/book" element={<BookingPage />} />
                  <Route path="/track" element={<TrackBookingPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="*" element={<HomePage />} />
                </Routes>
              </main>
              <Footer />
              <FloatingWhatsApp />
            </div>
          </BrowserRouter>
        </AuthProvider>
      </AtmosphereProvider>
    </MotionConfig>
  );
}
