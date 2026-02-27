import "dotenv/config";

export const config = {
  rpcUrl: process.env.RPC_URL ?? "",
  privateKey: process.env.PRIVATE_KEY ?? "",
  windmillAddress: process.env.WINDMILL_ADDRESS ?? "",
  pollInterval: Number(process.env.POLL_INTERVAL ?? "5000"),
};
