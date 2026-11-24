"use client";

import React from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { ProblemSection } from "@/components/landing/ProblemSection";
import { RecommendationInteractiveDemo } from "@/components/landing/RecommendationInteractiveDemo";
import { DiseaseDetectionDemo } from "@/components/landing/DiseaseDetectionDemo";
import { DemandForecastingDemo } from "@/components/landing/DemandForecastingDemo";
import { UserGroups } from "@/components/landing/UserGroups";
import { Footer } from "@/components/landing/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <ProblemSection />
        <RecommendationInteractiveDemo />
        <DiseaseDetectionDemo />
        <DemandForecastingDemo />
        <UserGroups />
      </main>
      <Footer />
    </div>
  );
}
