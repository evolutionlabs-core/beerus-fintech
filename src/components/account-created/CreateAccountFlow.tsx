import { useState } from "react";

import type { CreatedAccount } from "#/lib/types";

import AccountCreated from "./AccountCreated";
import CreateAccountForm from "./CreateAccountForm";

const CreateAccountFlow = () => {
  const [account, setAccount] = useState<CreatedAccount | null>(null);

  if (account) return <AccountCreated account={account} />;

  return <CreateAccountForm onCreated={setAccount} />;
};

export default CreateAccountFlow;
