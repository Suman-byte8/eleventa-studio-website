import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import HomeSections from "@/components/sections/HomeSections";
import "@/components/sections/sections.css";

export default function Home() {
  return (
    <div className="bg-ink">
      <Navbar tone="light" />
      <Hero />
      <HomeSections />
    </div>
  );
}
