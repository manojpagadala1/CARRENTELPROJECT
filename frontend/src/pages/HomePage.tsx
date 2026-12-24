import { useCallback, useEffect, useState } from "react";
import { fetchVehicles } from "../services/api";
import type { Vehicle } from "../types";
import { HeroSection } from "../sections/HeroSection";
import { ShowroomSection } from "../sections/ShowroomSection";
import { WhyChooseSection } from "../sections/WhyChooseSection";
import { HowItWorksSection } from "../sections/HowItWorksSection";
import { FleetSection } from "../sections/FleetSection";
import { JourneySection } from "../sections/JourneySection";
import { ReviewsSection } from "../sections/ReviewsSection";
import { ContactSection } from "../sections/ContactSection";
import { VehicleDetailModal } from "../components/VehicleDetailModal";

export function HomePage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchVehicles();
      setVehicles(data);
    } catch (err: any) {
      setError(err?.message || "Could not load vehicles from the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  return (
    <>
      <HeroSection />
      <ShowroomSection
        vehicles={vehicles}
        loading={loading}
        onViewDetails={(v) => setSelectedVehicle(v)}
      />
      <WhyChooseSection />
      <HowItWorksSection />
      <FleetSection
        vehicles={vehicles}
        loading={loading}
        error={error}
        onRetry={loadVehicles}
        onViewDetails={(v) => setSelectedVehicle(v)}
      />
      <JourneySection />
      <ReviewsSection />
      <ContactSection />
      <VehicleDetailModal
        vehicle={selectedVehicle}
        onClose={() => setSelectedVehicle(null)}
      />
    </>
  );
}
