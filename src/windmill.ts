import { Contract } from "ethers";
import { config } from "./config";
import { signer } from "./provider";

const WINDMILL_ABI = [
  "function nextOrderId() view returns (uint256)",
  "function getOrder(uint256) view returns (tuple(address maker, address buyToken, address sellToken, uint256 buyAmount, uint256 sellAmount, uint256 expiry, bool active))",
  "function priceAt(uint256 orderId, uint256 timestamp) view returns (uint256)",
  "function matchOrders(uint256 buyId, uint256 sellId)",
] as const;

export const windmill = new Contract(config.windmillAddress, WINDMILL_ABI, signer);
