const TRANSFER_PIN = "1234";

const simulateLatency = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

const verifyPin = async (pin: string): Promise<boolean> => {
  await simulateLatency(400);
  return pin === TRANSFER_PIN;
};

export { verifyPin };
