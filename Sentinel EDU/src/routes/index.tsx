import { createFileRoute } from "@tanstack/react-router";

import { Scene } from "@/components/home/Scene";
import { FloatingNav } from "@/components/home/FloatingNav";
import { Footer } from "@/components/home/Footer";
import { HomeMotionProvider } from "@/components/home/useScrollOrchestration";
import { Hero } from "@/components/home/sections/Hero";
import { PlatformEmerge } from "@/components/home/sections/PlatformEmerge";
import { RoleSequence } from "@/components/home/sections/RoleSequence";
import { Intelligence } from "@/components/home/sections/Intelligence";
import { ProductShowcase } from "@/components/home/sections/ProductShowcase";
import { AfricaContext } from "@/components/home/sections/AfricaContext";
import { FinalCTA } from "@/components/home/sections/FinalCTA";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sentinel EDU · AI-Powered Education for Rwanda" },
      {
        name: "description",
        content:
          "Sentinel EDU turns student performance data into meaningful academic guidance: early support alerts, analytics and a bilingual AI tutor.",
      },
      { property: "og:title", content: "Sentinel EDU · AI-Powered Education" },
      {
        property: "og:description",
        content:
          "Smarter student support, earlier intervention, better learning — built for Rwandan classrooms.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <HomeMotionProvider>
      <Scene />
      <FloatingNav />
      <main>
        <Hero />
        <PlatformEmerge />
        <RoleSequence />
        <Intelligence />
        <ProductShowcase />
        <AfricaContext />
        <FinalCTA />
      </main>
      <Footer />
    </HomeMotionProvider>
  );
}
