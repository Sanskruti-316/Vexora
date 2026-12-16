import http from "node:http";
import app, { checkLow } from "./server.js";
import { initDb } from "./db/index.js";

const PORT = 5055;
const BASE_URL = `http://localhost:${PORT}/api`;

async function main() {
  await initDb();
  await checkLow();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(PORT, resolve));
  console.log(`Test server running on port ${PORT}`);

  try {
    async function api(path, { method = "GET", token, body } = {}) {
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch(`${BASE_URL}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => null);
      return { status: res.status, ok: res.ok, data };
    }

    console.log("\n1. Login & role tokens");
    const ownerRes = await api("/login", {
      method: "POST",
      body: { email: "owner@gmail.com", password: "12345678" },
    });
    const mgrRes = await api("/login", {
      method: "POST",
      body: { email: "manager@gmail.com", password: "12345678" },
    });
    const wkrRes = await api("/login", {
      method: "POST",
      body: { email: "worker@gmail.com", password: "12345678" },
    });

    if (!ownerRes.ok || !mgrRes.ok || !wkrRes.ok) {
      throw new Error(`Login failed: ${JSON.stringify({ ownerRes, mgrRes, wkrRes })}`);
    }

    const ownerToken = ownerRes.data.token;
    const mgrToken = mgrRes.data.token;
    const wkrToken = wkrRes.data.token;
    console.log("ok: owner, manager, and worker logged in");

    console.log("\n2. Dashboard stats");
    const dash = await api("/dashboard", { token: mgrToken });
    if (!dash.ok || !dash.data.stockByType || !dash.data.totals) {
      throw new Error("Failed to get dashboard statistics");
    }
    console.log("ok: dashboard stats:", dash.data.totals);

    console.log("\n3. Timber search, sort & filter");
    const filterRes = await api("/timber?search=Teak&sort=qty&order=desc&avail=in", { token: wkrToken });
    if (!filterRes.ok || filterRes.data.length === 0) {
      throw new Error("Failed to search/filter timber stock");
    }
    console.log(`ok: filtered timber (${filterRes.data.length} item(s))`);

    console.log("\n4. Allocation request & accept");
    const teak = filterRes.data[0];
    const reqCreate = await api("/requests", {
      method: "POST",
      token: wkrToken,
      body: { kind: "allocate", timber_id: teak.id, qty: 5 },
    });
    if (!reqCreate.ok) throw new Error("Failed to create allocation request");

    const pending = await api("/requests?status=Pending", { token: mgrToken });
    const targetReq = pending.data[0];
    if (!targetReq) throw new Error("Pending request not found");

    const acceptRes = await api(`/requests/${targetReq.id}/accept`, {
      method: "POST",
      token: mgrToken,
    });
    if (!acceptRes.ok) throw new Error("Failed to accept request");
    console.log("ok: allocation requested and accepted");

    console.log("\n5. Transaction history");
    const txns = await api("/txns", { token: ownerToken });
    if (!txns.ok || txns.data.length === 0) {
      throw new Error("Failed to fetch transaction history");
    }
    console.log(`ok: ${txns.data.length} transaction entries retrieved`);

    console.log("\n6. Wastage recording");
    const wasteRes = await api("/wastage", {
      method: "POST",
      token: wkrToken,
      body: { timber_id: teak.id, qty: 1, reason: "Rotten knot" },
    });
    if (!wasteRes.ok) throw new Error("Failed to record timber wastage");
    console.log("ok: wastage recorded");

    console.log("\n7. Owner adds & deletes manager");
    const newMgrEmail = `newmgr_${Date.now()}@example.com`;
    const addMgr = await api("/users", {
      method: "POST",
      token: ownerToken,
      body: { name: "New Manager", email: newMgrEmail, password: "password123", role: "manager" },
    });
    if (!addMgr.ok) throw new Error("Failed to add manager");

    const usersList = await api("/users", { token: ownerToken });
    const foundMgr = usersList.data.find((u) => u.email === newMgrEmail);
    const delMgr = await api(`/users/${foundMgr.id}`, { method: "DELETE", token: ownerToken });
    if (!delMgr.ok) throw new Error("Failed to delete manager");
    console.log("ok: manager added and deleted");

    console.log("\n8. Manager adds & removes worker");
    const newWkrEmail = `newwkr_${Date.now()}@example.com`;
    const addWkr = await api("/users", {
      method: "POST",
      token: mgrToken,
      body: { name: "New Worker", email: newWkrEmail, password: "password123", role: "worker" },
    });
    if (!addWkr.ok) throw new Error("Failed to add worker");

    const wkrList = await api("/users", { token: mgrToken });
    const foundWkr = wkrList.data.find((u) => u.email === newWkrEmail);
    const delWkr = await api(`/users/${foundWkr.id}`, { method: "DELETE", token: mgrToken });
    if (!delWkr.ok) throw new Error("Failed to delete worker");
    console.log("ok: worker added and removed");

    console.log("\n9. Low stock notifications");
    const notifs = await api("/notifications", { token: mgrToken });
    if (!notifs.ok || notifs.data.length === 0) {
      throw new Error("Expected low stock notifications");
    }
    console.log(`ok: notification received: "${notifs.data[0].message}"`);

    console.log("\nAll backend integration tests passed.");
    server.close(() => process.exit(0));
  } catch (err) {
    console.error("Test execution failed:", err);
    server.close(() => process.exit(1));
  }
}

main().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
