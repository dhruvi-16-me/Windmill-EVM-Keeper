import { windmill } from "./windmill";
import { provider } from "./provider";

type Order = {
  maker: string;
  buyToken: string;
  sellToken: string;
  buyAmount: bigint;
  sellAmount: bigint;
  expiry: bigint;
  active: boolean;
};

function parseOrder(raw: readonly [string, string, string, bigint, bigint, bigint, boolean]): Order {
  return {
    maker: raw[0],
    buyToken: raw[1],
    sellToken: raw[2],
    buyAmount: raw[3],
    sellAmount: raw[4],
    expiry: raw[5],
    active: raw[6],
  };
}

function tokenPairCompatible(
  orderA: Order,
  orderB: Order
): { buyId: number; sellId: number } | null {
  if (
    orderA.buyToken === orderB.sellToken &&
    orderA.sellToken === orderB.buyToken
  ) {
    return { buyId: 0, sellId: 1 };
  }
  if (
    orderB.buyToken === orderA.sellToken &&
    orderB.sellToken === orderA.buyToken
  ) {
    return { buyId: 1, sellId: 0 };
  }
  return null;
}

export async function scanAndMatch(): Promise<{
  blockNumber: number;
  attempted: number;
  confirmed: number;
}> {
  const block = await provider.getBlock("latest");
  if (!block) {
    console.log("[Keeper] No block available");
    return { blockNumber: 0, attempted: 0, confirmed: 0 };
  }
  const currentTimestamp = block.timestamp;

  const nextId = await windmill.nextOrderId();
  const orderCount = Number(nextId);
  const orders: { id: number; order: Order }[] = [];

  for (let id = 0; id < orderCount; id++) {
    const raw = await windmill.getOrder(id);
    const order = parseOrder(raw);
    if (order.active) {
      orders.push({ id, order });
    }
  }

  let attempted = 0;
  let confirmed = 0;

  for (let i = 0; i < orders.length; i++) {
    for (let j = i + 1; j < orders.length; j++) {
      const pair = tokenPairCompatible(orders[i].order, orders[j].order);
      if (!pair) continue;

      const buyId = pair.buyId === 0 ? orders[i].id : orders[j].id;
      const sellId = pair.sellId === 0 ? orders[i].id : orders[j].id;

      const buyPrice = await windmill.priceAt(buyId, currentTimestamp);
      const sellPrice = await windmill.priceAt(sellId, currentTimestamp);

      if (buyPrice < sellPrice) continue;

      attempted++;
      console.log(`[Keeper] Crossing detected: buy #${buyId} sell #${sellId}`);

      try {
        const tx = await windmill.matchOrders(buyId, sellId);
        console.log(`[Keeper] Match tx sent: ${tx.hash}`);
        await tx.wait();
        console.log("[Keeper] Match confirmed");
        confirmed++;
      } catch {
        // Revert: another keeper may have matched or conditions changed
      }
    }
  }

  return {
    blockNumber: block.number,
    attempted,
    confirmed,
  };
}
