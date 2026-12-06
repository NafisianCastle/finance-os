import { LandingPage } from "@/components/landing/landing-page";
import { landingMetadata } from "@/components/landing/landing-metadata";

// Bangla comes from the URL here, not the cookie: see src/proxy.ts.
export const generateMetadata = () => landingMetadata("/bn");

export default LandingPage;
