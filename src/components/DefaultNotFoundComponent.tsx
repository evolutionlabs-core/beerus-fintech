import { Link } from "@tanstack/react-router";

const DefaultNotFoundComponent = () => (
  <div className="flex flex-col items-center justify-center font-allo">
    <h2 className="text-3xl">Page not found</h2>
    <Link to="/" replace className="hover:underline text-sm mt-3 text-blue-300">
      Go back home
    </Link>
  </div>
);

export default DefaultNotFoundComponent;
