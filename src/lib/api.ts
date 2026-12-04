const TRANSFER_PIN = "1234";

const verifyPin = async (pin: string): Promise<boolean> => pin === TRANSFER_PIN;

export { verifyPin };
