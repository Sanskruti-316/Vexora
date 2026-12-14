import {
  mergeSort,
  sortByManagerName,
  sortByDate,
  sortByPrice,
  sortByQuantity,
  sortByTimberType,
  filterInStock,
  filterOutOfStock,
  filterLowStock,
  filterAvailable,
  filterUnavailable,
  filterPending,
  filterApproved,
  filterDeclined,
  binarySearch,
  searchManagerName,
  searchWorkerName,
  searchWarehouseName,
  searchAddress,
  searchTimberName,
  searchSize,
  processTimberQuery,
} from "./algorithms.js";

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

console.log("=== VERIFYING COMPLETE ALGORITHMS SPECIFICATION ===\n");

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

console.log("--> Testing 2. Sorting Algorithms (Merge Sort)");

const sortedByMgrAsc = sortByManagerName(timberRecords, "ASC");
assert(sortedByMgrAsc[0].manager_name === "Amit Desai", "Sort by Manager Name ASC");
const sortedByMgrDesc = sortByManagerName(timberRecords, "DESC");
assert(sortedByMgrDesc[0].manager_name === "Priya Rao", "Sort by Manager Name DESC");
console.log("[PASS] 2.2 Sort by Manager Name: Verified (A-Z and Z-A)");

const sortedByDateAsc = sortByDate(timberRecords, "ASC");
assert(sortedByDateAsc[0].date === "2026-11-01", "Sort by Date Oldest first");
const sortedByDateDesc = sortByDate(timberRecords, "DESC");
assert(sortedByDateDesc[0].date === "2026-11-06", "Sort by Date Newest first");
console.log("[PASS] 2.3 Sort by Date: Verified (Oldest to Newest / Newest to Oldest)");

const sortedByPriceAsc = sortByPrice(timberRecords, "ASC");
assert(sortedByPriceAsc[0].price === 300, "Sort by Price Lowest");
const sortedByPriceDesc = sortByPrice(timberRecords, "DESC");
assert(sortedByPriceDesc[0].price === 850, "Sort by Price Highest");
console.log("[PASS] 2.4 Sort by Price: Verified (Lowest to Highest / Highest to Lowest)");

const sortedByQtyAsc = sortByQuantity(timberRecords, "ASC");
assert(sortedByQtyAsc[0].quantity === 0, "Sort by Qty Lowest");
const sortedByQtyDesc = sortByQuantity(timberRecords, "DESC");
assert(sortedByQtyDesc[0].quantity === 80, "Sort by Qty Highest");
console.log("[PASS] 2.5 Sort by Quantity: Verified (Lowest to Highest / Highest to Lowest)");

const sortedByTypeAsc = sortByTimberType(timberRecords, "ASC");
assert(sortedByTypeAsc[0].type === "Bamboo", "Sort by Type A-Z");
const sortedByTypeDesc = sortByTimberType(timberRecords, "DESC");
assert(sortedByTypeDesc[0].type === "Teak", "Sort by Type Z-A");
console.log("[PASS] 2.6 Sort by Timber Type: Verified (A-Z and Z-A)");

console.log("\n--> Testing 3. Filtering Algorithms (Linear Filtering)");

const inStock = filterInStock(timberRecords);
assert(inStock.every((r) => r.quantity > r.min_stock_level), "Filter In Stock");
console.log(`[PASS] 3.1 Filter In Stock: ${inStock.length} items found`);

const outStock = filterOutOfStock(timberRecords);
assert(outStock.length === 1 && outStock[0].type === "Bamboo", "Filter Out of Stock");
console.log("[PASS] 3.2 Filter Out of Stock: 1 item found (Bamboo, qty: 0)");

const lowStock = filterLowStock(timberRecords);
assert(lowStock.every((r) => r.quantity > 0 && r.quantity <= r.min_stock_level), "Filter Low Stock");
console.log(`[PASS] 3.3 Filter Low Stock: ${lowStock.length} items found (Pine, Oak)`);

const available = filterAvailable(timberRecords);
assert(available.length === 5, "Filter Available");
console.log(`[PASS] 3.4 Filter Available Timber: ${available.length} items found`);

const unavailable = filterUnavailable(timberRecords);
assert(unavailable.length === 1 && unavailable[0].type === "Bamboo", "Filter Unavailable");
console.log("[PASS] 3.5 Filter Unavailable Timber: 1 item found");

const pending = filterPending(requestRecords);
assert(pending.length === 2, "Filter Pending Requests");
console.log(`[PASS] 3.6 Filter Pending Requests: ${pending.length} pending requests`);

const approved = filterApproved(requestRecords);
assert(approved.length === 1 && approved[0].type === "Sal", "Filter Approved Requests");
console.log("[PASS] 3.7 Filter Approved Requests: 1 approved request");

const declined = filterDeclined(requestRecords);
assert(declined.length === 1 && declined[0].type === "Pine", "Filter Declined Requests");
console.log("[PASS] 3.8 Filter Declined Requests: 1 declined request");

console.log("\n--> Testing 4. Searching Algorithms (Binary Search)");

const foundMgr = searchManagerName(timberRecords, "Amit Desai");
assert(foundMgr.length === 2, "Search Manager Name");
console.log(`[PASS] 4.2 Search Manager Name: Found ${foundMgr.length} records for Amit Desai`);

const foundWorker = searchWorkerName(requestRecords, "Rohan Patil");
assert(foundWorker.length === 1, "Search Worker Name");
console.log("[PASS] 4.3 Search Worker Name: Found record for Rohan Patil");

const foundWh = searchWarehouseName(timberRecords, "Warehouse A");
assert(foundWh.length === 2, "Search Warehouse Name");
console.log(`[PASS] 4.4 Search Warehouse Name: Found ${foundWh.length} records for Warehouse A`);

const foundAddr = searchAddress(timberRecords, "Gokul Road");
assert(foundAddr.length === 2, "Search Address");
console.log(`[PASS] 4.5 Search Address: Found ${foundAddr.length} records for Gokul Road`);

const foundTimber = searchTimberName(timberRecords, "Teak");
assert(foundTimber.length === 1 && foundTimber[0].type === "Teak", "Search Timber Name");
console.log("[PASS] 4.6 Search Timber Name: Found record for Teak");

const foundSize = searchSize(timberRecords, "2x4");
assert(foundSize.length === 3, "Search Size");
console.log(`[PASS] 4.7 Search Size: Found ${foundSize.length} records for size 2x4`);

const notFound = binarySearch(timberRecords, "type", "Mahogany_Non_Existent");
assert(notFound.length === 0, "Binary search non-existent");
console.log("[PASS] Search Non-Existent: Correctly returns empty list ('Record Not Found')");

console.log("\n--> Testing 1. Main Timber Management System Pipeline");
const pipelineRes = processTimberQuery(timberRecords, {
  search: "Oak",
  searchField: "type",
  filter: "low_stock",
  sortField: "price",
  sortOrder: "ASC",
});
assert(pipelineRes.count === 1 && pipelineRes.records[0].type === "Oak", "Main pipeline execution");
console.log(`[PASS] 1. Main Algorithm Pipeline Output: Found ${pipelineRes.count} matching item: ${pipelineRes.records[0].type}`);

console.log("\n============================================================");
console.log("ALL ALGORITHMS VERIFIED AND FULLY PASSING SPECIFICATIONS!");
console.log("============================================================");
