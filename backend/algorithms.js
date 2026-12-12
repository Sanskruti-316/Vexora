function compareValues(a, b) {
  if (a === undefined || a === null) a = "";
  if (b === undefined || b === null) b = "";

  if (typeof a === "string" && typeof b === "string") {
    const isDateA = !isNaN(Date.parse(a)) && (a.includes("-") || a.includes("/"));
    const isDateB = !isNaN(Date.parse(b)) && (b.includes("-") || b.includes("/"));
    if (isDateA && isDateB) {
      const timeA = new Date(a).getTime();
      const timeB = new Date(b).getTime();
      return timeA < timeB ? -1 : timeA > timeB ? 1 : 0;
    }
  }

  const numA = Number(a);
  const numB = Number(b);
  if (!isNaN(numA) && !isNaN(numB) && typeof a !== "boolean" && typeof b !== "boolean") {
    return numA < numB ? -1 : numA > numB ? 1 : 0;
  }

  const strA = String(a).toLowerCase().trim();
  const strB = String(b).toLowerCase().trim();
  return strA.localeCompare(strB);
}

export function mergeSort(records, field, order = "ASC") {
  if (!Array.isArray(records) || records.length <= 1) {
    return records ? [...records] : [];
  }

  const mid = Math.floor(records.length / 2);
  const left = mergeSort(records.slice(0, mid), field, order);
  const right = mergeSort(records.slice(mid), field, order);

  return merge(left, right, field, order);
}

function merge(left, right, field, order) {
  const result = [];
  const isAsc = String(order).toUpperCase() !== "DESC";
  let i = 0;
  let j = 0;

  while (i < left.length && j < right.length) {
    const cmp = compareValues(left[i][field], right[j][field]);

    if (isAsc) {
      if (cmp <= 0) {
        result.push(left[i]);
        i++;
      } else {
        result.push(right[j]);
        j++;
      }
    } else {
      if (cmp >= 0) {
        result.push(left[i]);
        i++;
      } else {
        result.push(right[j]);
        j++;
      }
    }
  }

  while (i < left.length) {
    result.push(left[i]);
    i++;
  }
  while (j < right.length) {
    result.push(right[j]);
    j++;
  }

  return result;
}

export function sortByManagerName(records, order = "ASC") {
  return mergeSort(records, "manager_name", order);
}

export function sortByDate(records, order = "ASC") {
  return mergeSort(records, "date", order);
}

export function sortByPrice(records, order = "ASC") {
  return mergeSort(records, "price", order);
}

export function sortByQuantity(records, order = "ASC") {
  return mergeSort(records, "quantity", order);
}

export function sortByTimberType(records, order = "ASC") {
  return mergeSort(records, "type", order);
}

export function filterInStock(records, threshold = 10) {
  const result = [];
  for (const record of records) {
    const qty = Number(record.quantity ?? record.qty ?? 0);
    const limit = Number(record.min_stock_level ?? record.min ?? threshold);
    if (qty >= limit) {
      result.push(record);
    }
  }
  return result;
}

export function filterOutOfStock(records) {
  const result = [];
  for (const record of records) {
    const qty = Number(record.quantity ?? record.qty ?? 0);
    if (qty === 0) {
      result.push(record);
    }
  }
  return result;
}

export function filterLowStock(records, threshold = 10) {
  const result = [];
  for (const record of records) {
    const qty = Number(record.quantity ?? record.qty ?? 0);
    const limit = Number(record.min_stock_level ?? record.min ?? threshold);
    if (qty > 0 && qty <= limit) {
      result.push(record);
    }
  }
  return result;
}

export function filterAvailable(records) {
  const result = [];
  for (const record of records) {
    const avail = Number(record.available_quantity ?? record.quantity ?? record.qty ?? 0);
    if (avail > 0) {
      result.push(record);
    }
  }
  return result;
}

export function filterUnavailable(records) {
  const result = [];
  for (const record of records) {
    const avail = Number(record.available_quantity ?? record.quantity ?? record.qty ?? 0);
    if (avail === 0) {
      result.push(record);
    }
  }
  return result;
}

export function filterPending(records) {
  const result = [];
  for (const record of records) {
    const status = String(record.request_status ?? record.status ?? "").toUpperCase();
    if (status === "PENDING") {
      result.push(record);
    }
  }
  return result;
}

export function filterApproved(records) {
  const result = [];
  for (const record of records) {
    const status = String(record.request_status ?? record.status ?? "").toUpperCase();
    if (status === "APPROVED" || status === "ACCEPTED") {
      result.push(record);
    }
  }
  return result;
}

export function filterDeclined(records) {
  const result = [];
  for (const record of records) {
    const status = String(record.request_status ?? record.status ?? "").toUpperCase();
    if (status === "DECLINED" || status === "REJECTED") {
      result.push(record);
    }
  }
  return result;
}

export function binarySearch(records, field, searchValue) {
  if (!Array.isArray(records) || records.length === 0) return [];
  if (searchValue === undefined || searchValue === null || String(searchValue).trim() === "") {
    return records;
  }

  const sorted = mergeSort(records, field, "ASC");
  const target = String(searchValue).toLowerCase().trim();

  let low = 0;
  let high = sorted.length - 1;
  let matchIndex = -1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const midVal = String(sorted[mid][field] ?? "").toLowerCase().trim();

    if (midVal === target || midVal.includes(target)) {
      matchIndex = mid;
      break;
    } else if (midVal < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  if (matchIndex === -1) {
    return [];
  }

  const matches = [];

  let left = matchIndex;
  while (left >= 0) {
    const val = String(sorted[left][field] ?? "").toLowerCase().trim();
    if (val === target || val.includes(target)) {
      matches.unshift(sorted[left]);
      left--;
    } else {
      break;
    }
  }

  let right = matchIndex + 1;
  while (right < sorted.length) {
    const val = String(sorted[right][field] ?? "").toLowerCase().trim();
    if (val === target || val.includes(target)) {
      matches.push(sorted[right]);
      right++;
    } else {
      break;
    }
  }

  return matches;
}

export function searchManagerName(records, name) {
  return binarySearch(records, "manager_name", name);
}

export function searchWorkerName(records, name) {
  return binarySearch(records, "worker_name", name);
}

export function searchWarehouseName(records, name) {
  return binarySearch(records, "warehouse", name);
}

export function searchAddress(records, address) {
  return binarySearch(records, "address", address);
}

export function searchTimberName(records, name) {
  return binarySearch(records, "type", name);
}

export function searchSize(records, size) {
  return binarySearch(records, "size", size);
}

export function processTimberQuery(records, options = {}) {
  let result = Array.isArray(records) ? [...records] : [];

  if (options.search && options.search.trim() !== "") {
    if (options.searchField && options.searchField !== "all") {
      result = binarySearch(result, options.searchField, options.search);
    } else {
      const typeMatches = binarySearch(result, "type", options.search);
      const sizeMatches = binarySearch(result, "size", options.search);
      const seen = new Set();
      const combined = [];
      for (const item of [...typeMatches, ...sizeMatches]) {
        const id = item.id || item.timber_id;
        if (!seen.has(id)) {
          seen.add(id);
          combined.push(item);
        }
      }
      result = combined;
    }
  }

  if (options.filter) {
    switch (options.filter.toLowerCase()) {
      case "in_stock":
      case "in":
        result = filterInStock(result, options.threshold);
        break;
      case "out_of_stock":
      case "out":
        result = filterOutOfStock(result);
        break;
      case "low_stock":
      case "low":
        result = filterLowStock(result, options.threshold);
        break;
      case "available":
        result = filterAvailable(result);
        break;
      case "unavailable":
        result = filterUnavailable(result);
        break;
      case "pending":
        result = filterPending(result);
        break;
      case "approved":
        result = filterApproved(result);
        break;
      case "declined":
        result = filterDeclined(result);
        break;
      default:
        break;
    }
  }

  if (options.sortField) {
    result = mergeSort(result, options.sortField, options.sortOrder || "ASC");
  }

  return {
    count: result.length,
    records: result,
    message: result.length === 0 ? "No Records Found" : "Success",
  };
}

export class StockMutexLock {
  constructor() {
    this.locks = new Map();
    this.queueLengths = new Map();
  }

  async acquire(timberId) {
    const key = String(timberId);
    this.queueLengths.set(key, (this.queueLengths.get(key) || 0) + 1);

    let release;
    const nextLock = new Promise((resolve) => {
      release = resolve;
    });

    const currentLock = this.locks.get(key) || Promise.resolve();
    this.locks.set(key, currentLock.then(() => nextLock));

    await currentLock;

    let isReleased = false;
    return () => {
      if (!isReleased) {
        isReleased = true;
        const remaining = (this.queueLengths.get(key) || 1) - 1;
        if (remaining <= 0) {
          this.queueLengths.delete(key);
          this.locks.delete(key);
        } else {
          this.queueLengths.set(key, remaining);
        }
        release();
      }
    };
  }

  async withLock(timberId, fn) {
    const unlock = await this.acquire(timberId);
    try {
      return await fn();
    } finally {
      unlock();
    }
  }

  isLocked(timberId) {
    return (this.queueLengths.get(String(timberId)) || 0) > 0;
  }

  getQueueLength(timberId) {
    return this.queueLengths.get(String(timberId)) || 0;
  }
}

export const stockMutex = new StockMutexLock();
