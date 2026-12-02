import AsyncBoundary from "#/components/AsyncBoundary";
import SectionHeader from "#/components/SectionHeader";

import HowItWorksSkeleton from "./HowItWorksSkeleton";
import HowItWorksSteps from "./HowItWorksSteps";

const HowItWorks = () => (
  <section aria-labelledby="how-it-works-heading" className="flex flex-col gap-4">
    <SectionHeader headingId="how-it-works-heading" title="How it works" />
    <AsyncBoundary fallback={<HowItWorksSkeleton />} errorTitle="Couldn't load these steps">
      <HowItWorksSteps />
    </AsyncBoundary>
  </section>
);

export default HowItWorks;
