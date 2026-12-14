import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

export function FinalCTA() {
  return (
    <section className="flex min-h-svh flex-col items-center justify-center px-4 text-center sm:px-6">
      <h2 className="font-display max-w-2xl text-4xl leading-tight font-bold sm:text-6xl">
        Make every school decision count.
      </h2>
      <p className="mt-5 max-w-md text-sm text-muted-foreground sm:text-base">
        Sentinel EDU brings people, information and intelligence together.
      </p>
      <Button variant="hero" size="lg" className="mt-9" asChild>
        <Link to="/login">Enter Sentinel EDU</Link>
      </Button>
    </section>
  );
}
