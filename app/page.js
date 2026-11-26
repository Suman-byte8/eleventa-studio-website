import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Blockhaus from "@/components/blockhaus/Blockhaus";
import "@/components/blockhaus/blockhaus.css";

export default function Home() {
  return (
    <div className="bg-black">
      <Navbar />
      <Hero />
      <Blockhaus />
    </div>
  );
}
