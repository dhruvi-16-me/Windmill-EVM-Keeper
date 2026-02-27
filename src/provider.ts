import { JsonRpcProvider, Wallet } from "ethers";
import { config } from "./config";

const provider = new JsonRpcProvider(config.rpcUrl);
const wallet = new Wallet(config.privateKey, provider);
const signer = wallet.connect(provider);

export { provider, signer };
