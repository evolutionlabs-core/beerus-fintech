import { buttonVariants } from "@heroui/styles";
import { Link } from "@tanstack/react-router";

const RecipientNotFound = () => (
  <div className="flex flex-col items-center gap-3 rounded-bf-lg bg-bf-surface-muted px-6 py-12 text-center">
    <h1 className="text-bf-section-title text-bf-ink">We couldn't find this account</h1>
    <p className="text-bf-label font-normal text-bf-ink-muted">
      Check the account number and bank, then try again.
    </p>
    <Link to="/send" className={buttonVariants({ variant: "outline", className: "mt-1" })}>
      Back to Send money
    </Link>
  </div>
);

export default RecipientNotFound;
