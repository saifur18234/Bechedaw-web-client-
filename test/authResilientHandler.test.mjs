import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createResilientHandler, isTopologyClosedError } from "../src/app/lib/authResilientHandler.mjs";

// Fake bundles stand in for { client, auth, handler, isDead } — no MongoDB,
// no Better Auth, no network. The factory counts creations so reuse and
// recovery behavior are directly observable.

function fakeBundle(label, behavior) {
  const bundle = {
    label,
    handlerCalls: [],
    closed: false,
    client: { close: async () => { bundle.closed = true; } },
    isDead: behavior.isDead || (async () => false),
    handler: async (req) => {
      bundle.handlerCalls.push(req);
      return behavior.handle(req, bundle.handlerCalls.length);
    },
  };
  return bundle;
}

const req = () => ({ cloned: false, clone() { return { cloned: true }; } });
const ok = () => ({ status: 200 });

describe("createResilientHandler", () => {
  it("reuses a healthy bundle across requests", async () => {
    let created = 0;
    const handler = createResilientHandler(() => { created++; return fakeBundle("b1", { handle: ok }); });
    assert.equal((await handler(req())).status, 200);
    assert.equal((await handler(req())).status, 200);
    assert.equal(created, 1);
  });

  it("concurrent requests share one in-flight bundle creation", async () => {
    let created = 0;
    const handler = createResilientHandler(async () => {
      created++;
      await new Promise((r) => setTimeout(r, 20));
      return fakeBundle("b1", { handle: ok });
    });
    const results = await Promise.all([handler(req()), handler(req()), handler(req()), handler(req()), handler(req())]);
    assert.equal(created, 1);
    assert.ok(results.every((r) => r.status === 200));
  });

  it("thrown MongoTopologyClosedError triggers recreate + one retry", async () => {
    let created = 0;
    const bundles = [];
    const handler = createResilientHandler(() => {
      created++;
      const b = created === 1
        ? fakeBundle("dead", { handle: () => { const e = new Error("Topology is closed"); e.name = "MongoTopologyClosedError"; throw e; } })
        : fakeBundle("fresh", { handle: ok });
      bundles.push(b);
      return b;
    });
    const res = await handler(req());
    assert.equal(res.status, 200);
    assert.equal(created, 2);
    assert.equal(bundles[0].closed, true);
    assert.equal(bundles[1].handlerCalls[0].cloned, true); // retry used the clone
  });

  it("500 from a verifiably dead client triggers recreate + one retry", async () => {
    let created = 0;
    const handler = createResilientHandler(() => {
      created++;
      return created === 1
        ? fakeBundle("dead", { handle: () => ({ status: 500 }), isDead: async () => true })
        : fakeBundle("fresh", { handle: ok });
    });
    assert.equal((await handler(req())).status, 200);
    assert.equal(created, 2);
  });

  it("500 from a healthy client is returned as-is (no recreation)", async () => {
    let created = 0;
    const handler = createResilientHandler(() => {
      created++;
      return fakeBundle("b", { handle: () => ({ status: 500 }), isDead: async () => false });
    });
    assert.equal((await handler(req())).status, 500);
    assert.equal(created, 1);
  });

  it("non-topology errors propagate without retry", async () => {
    let created = 0;
    const handler = createResilientHandler(() => {
      created++;
      return fakeBundle("b", { handle: () => { throw new Error("validation exploded"); } });
    });
    await assert.rejects(() => handler(req()), /validation exploded/);
    assert.equal(created, 1);
  });

  it("a failed bundle creation does not poison later requests", async () => {
    let created = 0;
    const handler = createResilientHandler(async () => {
      created++;
      if (created === 1) throw new Error("connect failed (test)");
      return fakeBundle("fresh", { handle: ok });
    });
    await assert.rejects(() => handler(req()), /connect failed/);
    assert.equal((await handler(req())).status, 200);
    assert.equal(created, 2);
  });

  it("retry happens at most once (no endless loop)", async () => {
    let created = 0;
    const handler = createResilientHandler(() => {
      created++;
      return fakeBundle("b" + created, { handle: () => ({ status: 500 }), isDead: async () => true });
    });
    assert.equal((await handler(req())).status, 500);
    assert.equal(created, 2); // original + exactly one recreation
  });
});

describe("isTopologyClosedError", () => {
  it("recognizes driver topology-closed shapes only", () => {
    const named = new Error("x"); named.name = "MongoTopologyClosedError";
    assert.equal(isTopologyClosedError(named), true);
    assert.equal(isTopologyClosedError(new Error("Topology is closed")), true);
    assert.equal(isTopologyClosedError(new Error("connect ECONNREFUSED")), false);
    assert.equal(isTopologyClosedError(null), false);
  });
});
