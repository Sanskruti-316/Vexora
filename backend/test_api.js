import { fileURLToPath } from "node:url";

const BASE_URL = "http://localhost:5000/api";

async function runTests() {
  console.log("Running API tests\n");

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

  console.log("1. Login");
  const ownerLogin = await api("/login", {
    method: "POST",
    body: { email: "owner@gmail.com", password: "12345678" },
  });
  const managerLogin = await api("/login", {
    method: "POST",
    body: { email: "manager@gmail.com", password: "12345678" },
  });
  const workerLogin = await api("/login", {
    method: "POST",
    body: { email: "worker@gmail.com", password: "12345678" },
  });

  if (!ownerLogin.ok || !managerLogin.ok || !workerLogin.ok) {
    throw new Error("Login failed for one or more roles");
  }
  const ownerToken = ownerLogin.data.token;
  const managerToken = managerLogin.data.token;
  const workerToken = workerLogin.data.token;
  console.log("ok: owner, manager, and worker logged in");

  console.log("\n2. Dashboard stats");
  const dashRes = await api("/dashboard", { token: managerToken });
  if (!dashRes.ok || !dashRes.data.totals || !dashRes.data.stockByType) {
    throw new Error("Dashboard response missing required fields");
  }
  console.log(`ok: dashboard (${dashRes.data.totals.types} types, ${dashRes.data.totals.units} units, ${dashRes.data.totals.low} low)`);

  console.log("\n3. Timber search, sort, and filter");
  const timberSearch = await api("/timber?search=Teak&sort=qty&order=desc", { token: workerToken });
  if (!timberSearch.ok || timberSearch.data.length === 0) {
    throw new Error("Search/filter for Teak returned empty");
  }
  console.log(`ok: search returned ${timberSearch.data.length} item(s)`);

  console.log("\n4. Worker request & manager accept");
  const teakItem = timberSearch.data[0];
  const reqRes = await api("/requests", {
    method: "POST",
    token: workerToken,
    body: {
      kind: "allocate",
      timber_id: teakItem.id,
      qty: 5,
    },
  });
  if (!reqRes.ok) throw new Error("Worker failed to submit allocation request");

  const pendingList = await api("/requests?status=Pending", { token: managerToken });
  const pendingItem = pendingList.data[0];
  if (!pendingItem) throw new Error("Manager could not find pending request");

  const acceptRes = await api(`/requests/${pendingItem.id}/accept`, {
    method: "POST",
    token: managerToken,
  });
  if (!acceptRes.ok) throw new Error("Manager accept request failed");
  console.log("ok: allocation request submitted and accepted");

  console.log("\n5. Transaction history");
  const txRes = await api("/txns", { token: ownerToken });
  if (!txRes.ok || txRes.data.length === 0) {
    throw new Error("Could not fetch transaction history");
  }
  console.log(`ok: ${txRes.data.length} transaction entries`);

  console.log("\n6. Wastage recording");
  const wasteRes = await api("/wastage", {
    method: "POST",
    token: workerToken,
    body: {
      timber_id: teakItem.id,
      qty: 2,
      reason: "Cracked end grain during sawing",
    },
  });
  if (!wasteRes.ok) throw new Error("Recording timber wastage failed");
  console.log("ok: wastage recorded");

  console.log("\n7. Manager adds and removes worker");
  const newWorkerEmail = `testworker_${Date.now()}@test.com`;
  const addWorkerRes = await api("/users", {
    method: "POST",
    token: managerToken,
    body: {
      name: "Test Worker",
      email: newWorkerEmail,
      password: "password123",
      role: "worker",
    },
  });
  if (!addWorkerRes.ok) throw new Error("Manager could not create worker");

  const workersList = await api("/users", { token: managerToken });
  const createdWorker = workersList.data.find((u) => u.email === newWorkerEmail);
  if (!createdWorker) throw new Error("Created worker not found in list");

  const delWorkerRes = await api(`/users/${createdWorker.id}`, {
    method: "DELETE",
    token: managerToken,
  });
  if (!delWorkerRes.ok) throw new Error("Manager could not delete worker");
  console.log("ok: worker created and deleted");

  console.log("\n8. Owner adds and deletes manager");
  const newMgrEmail = `testmgr_${Date.now()}@test.com`;
  const addMgrRes = await api("/users", {
    method: "POST",
    token: ownerToken,
    body: {
      name: "Warehouse Manager Two",
      email: newMgrEmail,
      password: "password123",
      role: "manager",
    },
  });
  if (!addMgrRes.ok) throw new Error("Owner could not create manager");

  const allUsers = await api("/users", { token: ownerToken });
  const createdMgr = allUsers.data.find((u) => u.email === newMgrEmail);
  if (!createdMgr) throw new Error("Created manager not found in owner list");

  const delMgrRes = await api(`/users/${createdMgr.id}`, {
    method: "DELETE",
    token: ownerToken,
  });
  if (!delMgrRes.ok) throw new Error("Owner could not delete manager");
  console.log("ok: manager created and deleted");

  console.log("\n9. Low stock alerts");
  const notifRes = await api("/notifications", { token: managerToken });
  if (!notifRes.ok || notifRes.data.length === 0) {
    throw new Error("Expected low stock notifications");
  }
  console.log(`ok: ${notifRes.data.length} low-stock notification(s)`);

  console.log("\nAll API tests passed.");
  process.exit(0);
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
