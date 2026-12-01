import Navbar from "@/components/Navbar";
import PrivacyPage from "@/components/privacy/PrivacyPage";
import "@/components/sections/sections.css";
import "@/components/privacy/privacy.css";

const description =
  "How Eleventa Studio handles your information: what our website collects, why, the services we use, and your rights under India's DPDP Act, 2023.";

export const metadata = {
  title: "Privacy Policy | Eleventa Studio",
  description,
  openGraph: {
    title: "Privacy Policy | Eleventa Studio",
    description,
    siteName: "Eleventa Studio",
    locale: "en_IN",
    type: "website",
  },
};

export default function Page() {
  return (
    <div className="bg-ink">
      <Navbar />
      <PrivacyPage />
    </div>
  );
}
