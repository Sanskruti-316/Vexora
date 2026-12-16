import {
  mergeSort,
  filterInStock,
  filterOutOfStock,
  filterLowStock,
  filterAvailable,
  filterUnavailable,
  filterPending,
  filterApproved,
  filterDeclined,
  binarySearch,
  processTimberQuery,
} from "./algorithms.js";

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

console.log("Running algorithm tests\n");

const timberRecords = [
  { id: 1, type: "Teak", size: "2x4", quantity: 50, price: 850, date: "2026-11-01", min_stock_level: 45, warehouse: "Warehouse A", manager_name: "Amit Desai", address: "Gokul Road" },
  { id: 2, type: "Sal", size: "2x5", quantity: 80, price: 650, date: "2026-11-02", min_stock_level: 50, warehouse: "Warehouse A", manager_name: "Priya Rao", address: "Keshwapur" },
  { id: 3, type: "Pine", size: "1.5x4", quantity: 35, price: 450, date: "2026-11-03", min_stock_level: 40, warehouse: "Warehouse B", manager_name: "Kiran Joshi", address: "Silver Town" },
  { id: 4, type: "Oak", size: "2x4", quantity: 18, price: 700, date: "2026-11-04", min_stock_level: 25, warehouse: "Warehouse B", manager_name: "Amit Desai", address: "Gokul Road" },
  { id: 5, type: "Bamboo", size: "1x3", quantity: 0, price: 300, date: "2026-11-06", min_stock_level: 20, warehouse: "Warehouse C", manager_name: "Priya Rao", address: "Keshwapur" },
  { id: 6, type: "Cedar", size: "2x4", quantity: 70, price: 550, date: "2026-11-05", min_stock_level: 50, warehouse: "Warehouse C", manager_name: "Kiran Joshi", address: "Silver Town" },
];

const requestRecords = [
  { id: 101, worker_name: "Rohan Patil", type: "Teak", request_status: "PENDING" },
  { id: 102, worker_name: "Neha Kulkarni", type: "Sal", request_status: "APPROVED" },
  { id: 103, worker_name: "Akash Rao", type: "Pine", request_status: "DECLINED" },
  { id: 104, worker_name: "Sneha Hegde", type: "Oak", request_status: "PENDING" },
];

console.log("Sorting (Merge Sort)");

assert(mergeSort(timberRecords, "manager_name", "ASC")[0].manager_name === "Amit Desai", "Sort by Manager Name ASC");
assert(mergeSort(timberRecords, "manager_name", "DESC")[0].manager_name === "Priya Rao", "Sort by Manager Name DESC");
console.log("ok: sort by manager name");

assert(mergeSort(timberRecords, "date", "ASC")[0].date === "2026-11-01", "Sort by Date Oldest first");
assert(mergeSort(timberRecords, "date", "DESC")[0].date === "2026-11-06", "Sort by Date Newest first");
console.log("ok: sort by date");

assert(mergeSort(timberRecords, "price", "ASC")[0].price === 300, "Sort by Price Lowest");
assert(mergeSort(timberRecords, "price", "DESC")[0].price === 850, "Sort by Price Highest");
console.log("ok: sort by price");

assert(mergeSort(timberRecords, "quantity", "ASC")[0].quantity === 0, "Sort by Qty Lowest");
assert(mergeSort(timberRecords, "quantity", "DESC")[0].quantity === 80, "Sort by Qty Highest");
console.log("ok: sort by quantity");

assert(mergeSort(timberRecords, "type", "ASC")[0].type === "Bamboo", "Sort by Type A-Z");
assert(mergeSort(timberRecords, "type", "DESC")[0].type === "Teak", "Sort by Type Z-A");
console.log("ok: sort by timber type");

console.log("\nFiltering (Linear)");

const inStock = filterInStock(timberRecords);
assert(inStock.every((r) => r.quantity > r.min_stock_level), "Filter In Stock");
console.log(`ok: in stock (${inStock.length})`);

const outStock = filterOutOfStock(timberRecords);
assert(outStock.length === 1 && outStock[0].type === "Bamboo", "Filter Out of Stock");
console.log("ok: out of stock (1)");

const lowStock = filterLowStock(timberRecords);
assert(lowStock.every((r) => r.quantity > 0 && r.quantity <= r.min_stock_level), "Filter Low Stock");
console.log(`ok: low stock (${lowStock.length})`);

const available = filterAvailable(timberRecords);
assert(available.length === 5, "Filter Available");
console.log(`ok: available (${available.length})`);

const unavailable = filterUnavailable(timberRecords);
assert(unavailable.length === 1 && unavailable[0].type === "Bamboo", "Filter Unavailable");
console.log("ok: unavailable (1)");

const pending = filterPending(requestRecords);
assert(pending.length === 2, "Filter Pending Requests");
console.log(`ok: pending (${pending.length})`);

const approved = filterApproved(requestRecords);
assert(approved.length === 1 && approved[0].type === "Sal", "Filter Approved Requests");
console.log("ok: approved (1)");

const declined = filterDeclined(requestRecords);
assert(declined.length === 1 && declined[0].type === "Pine", "Filter Declined Requests");
console.log("ok: declined (1)");

console.log("\nSearching (Binary Search)");

const foundMgr = binarySearch(timberRecords, "manager_name", "Amit Desai");
assert(foundMgr.length === 2, "Search Manager Name");
console.log(`ok: search manager name (${foundMgr.length})`);

const foundWorker = binarySearch(requestRecords, "worker_name", "Rohan Patil");
assert(foundWorker.length === 1, "Search Worker Name");
console.log("ok: search worker name (1)");

const foundWh = binarySearch(timberRecords, "warehouse", "Warehouse A");
assert(foundWh.length === 2, "Search Warehouse Name");
console.log(`ok: search warehouse (${foundWh.length})`);

const foundAddr = binarySearch(timberRecords, "address", "Gokul Road");
assert(foundAddr.length === 2, "Search Address");
console.log(`ok: search address (${foundAddr.length})`);

const foundTimber = binarySearch(timberRecords, "type", "Teak");
assert(foundTimber.length === 1 && foundTimber[0].type === "Teak", "Search Timber Name");
console.log("ok: search timber name (1)");

const foundSize = binarySearch(timberRecords, "size", "2x4");
assert(foundSize.length === 3, "Search Size");
console.log(`ok: search size (${foundSize.length})`);

const notFound = binarySearch(timberRecords, "type", "Mahogany_Non_Existent");
assert(notFound.length === 0, "Binary search non-existent");
console.log("ok: search non-existent (0)");

console.log("\nPipeline");
const pipelineRes = processTimberQuery(timberRecords, {
  search: "Oak",
  searchField: "type",
  filter: "low_stock",
  sortField: "price",
  sortOrder: "ASC",
});
assert(pipelineRes.count === 1 && pipelineRes.records[0].type === "Oak", "Main pipeline execution");
console.log(`ok: pipeline (${pipelineRes.count} -> ${pipelineRes.records[0].type})`);

console.log("\nAll algorithm tests passed.");
