import { config } from "./config";
import { provider } from "./provider";
import { scanAndMatch } from "./matcher";

async function main() {
  const network = await provider.getNetwork();
  console.log(`[Keeper] Connected to network: ${network.name} (chainId ${network.chainId})`);
  console.log(`[Keeper] Windmill: ${config.windmillAddress}`);
  console.log(`[Keeper] Poll interval: ${config.pollInterval}ms`);
}

main().catch((err) => {
  console.error("[Keeper] Startup error:", err);
  process.exit(1);
});

setInterval(async () => {
  try {
    console.log("[Keeper] Scanning orders...");
    const { blockNumber, attempted, confirmed } = await scanAndMatch();
    console.log(
      `[Keeper] Block ${blockNumber} | matches attempted: ${attempted} | matches confirmed: ${confirmed}`
    );
  } catch (err) {
    console.error("[Keeper] Poll error (continuing):", err);
  }
}, config.pollInterval);
