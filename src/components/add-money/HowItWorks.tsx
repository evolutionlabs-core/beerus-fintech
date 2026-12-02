import { Suspense } from "react";

import SectionHeader from "#/components/SectionHeader";

import HowItWorksSkeleton from "./HowItWorksSkeleton";
import HowItWorksSteps from "./HowItWorksSteps";

const HowItWorks = () => (
  <section aria-labelledby="how-it-works-heading" className="flex flex-col gap-4">
    <SectionHeader headingId="how-it-works-heading" title="How it works" />
    <Suspense fallback={<HowItWorksSkeleton />}>
      <HowItWorksSteps />
    </Suspense>
  </section>
);

export default HowItWorks;
