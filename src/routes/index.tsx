import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: App });

function App() {
  return (
    <main className="justify-center items-center flex">
      <h1 className="text-white text-3xl">Beerus fintech starter</h1>
    </main>
  );
}
