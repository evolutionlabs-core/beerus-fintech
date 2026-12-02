import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: App });

function App() {
  return (
    <main className="justify-center items-center flex flex-col gap-y-4">
      <h1 className="text-white text-3xl">Beerus fintech starter</h1>
      <h1 className="text-white text-3xl font-allo">Beerus fintech starter allo</h1>
      <h1 className="text-white text-3xl font-outfit">Beerus fintech starter outfit</h1>
    </main>
  );
}
