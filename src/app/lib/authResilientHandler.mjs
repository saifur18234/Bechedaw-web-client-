// Resilient Better Auth handler for serverless MongoDB usage.
//
// A bundle = { client, auth, handler, isDead } built by the factory in
// auth.js (MongoClient + adapter + betterAuth instance created together).
// This wrapper:
//  - shares ONE in-flight bundle creation across concurrent requests,
//  - reuses the healthy cached bundle for every request,
//  - on a thrown MongoTopologyClosedError, or a 500 response from a bundle
//    whose client is verifiably dead, discards the bundle, builds a fresh
//    one (new client + adapter + auth together, so no stale references
//    survive), and retries the request exactly once with a cloned request,
//  - never retries other errors/statuses, and never loops.

export function isTopologyClosedError(e) {
  if (!e) return false;
  return (
    e.name === "MongoTopologyClosedError" ||
    e.code === "ERR_MONGODB_TOPOLOGY_CLOSED" ||
    /Topology is closed/i.test(String(e.message || ""))
  );
}

export function createResilientHandler(createBundle) {
  let cached = null;
  let inflight = null;

  async function getBundle() {
    if (cached) return cached;
    if (inflight) return inflight;
    inflight = (async () => {
      try {
        const bundle = await createBundle();
        cached = bundle;
        return bundle;
      } finally {
        inflight = null;
      }
    })();
    return inflight;
  }

  function invalidate(bundle) {
    if (cached === bundle) cached = null;
    try {
      const closing = bundle?.client?.close?.(true);
      if (closing?.catch) closing.catch(() => {});
    } catch {}
  }

  return async function resilientHandler(request) {
    const bundle = await getBundle();

    let retryRequest = null;
    try { retryRequest = typeof request?.clone === "function" ? request.clone() : null; } catch {}

    let response = null;
    let thrown = null;
    try {
      response = await bundle.handler(request);
    } catch (e) {
      thrown = e;
    }

    const failed = Boolean(thrown) || !response || response.status === 500;
    if (!failed) return response;

    let dead = thrown ? isTopologyClosedError(thrown) : false;
    if (!dead && response?.status === 500 && typeof bundle.isDead === "function") {
      try { dead = await bundle.isDead(); } catch { dead = true; }
    }
    if (!dead || !retryRequest) {
      if (thrown) throw thrown;
      return response;
    }

    invalidate(bundle);
    const fresh = await getBundle();
    return fresh.handler(retryRequest);
  };
}
