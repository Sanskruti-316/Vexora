function compareValues(a, b) {
  if (a == null) a = "";
  if (b == null) b = "";

  if (typeof a === "string" && typeof b === "string" && (a.includes("-") || a.includes("/")) && (b.includes("-") || b.includes("/"))) {
    const tA = Date.parse(a);
    const tB = Date.parse(b);
    if (!isNaN(tA) && !isNaN(tB)) {
      return tA < tB ? -1 : tA > tB ? 1 : 0;
    }
  }

  const numA = Number(a);
  const numB = Number(b);
  if (!isNaN(numA) && !isNaN(numB) && typeof a !== "boolean" && typeof b !== "boolean") {
    return numA < numB ? -1 : numA > numB ? 1 : 0;
  }

  return String(a).toLowerCase().trim().localeCompare(String(b).toLowerCase().trim());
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
    if (isAsc ? cmp <= 0 : cmp >= 0) {
      result.push(left[i++]);
    } else {
      result.push(right[j++]);
    }
  }

  return result.concat(left.slice(i), right.slice(j));
}

export const filterInStock = (records, threshold = 10) =>
  records.filter((r) => Number(r.quantity ?? r.qty ?? 0) >= Number(r.min ?? threshold));

export const filterOutOfStock = (records) =>
  records.filter((r) => Number(r.quantity ?? r.qty ?? 0) === 0);

export const filterLowStock = (records, threshold = 10) =>
  records.filter((r) => {
    const q = Number(r.quantity ?? r.qty ?? 0);
    return q > 0 && q <= Number(r.min ?? threshold);
  });

export const filterAvailable = (records) =>
  records.filter((r) => Number(r.available_quantity ?? r.quantity ?? r.qty ?? 0) > 0);

export const filterUnavailable = (records) =>
  records.filter((r) => Number(r.available_quantity ?? r.quantity ?? r.qty ?? 0) === 0);

export const filterPending = (records) =>
  records.filter((r) => String(r.status ?? "").toUpperCase() === "PENDING");

export const filterApproved = (records) =>
  records.filter((r) => ["APPROVED", "ACCEPTED"].includes(String(r.status ?? "").toUpperCase()));

export const filterDeclined = (records) =>
  records.filter((r) => ["DECLINED", "REJECTED"].includes(String(r.status ?? "").toUpperCase()));

export function binarySearch(records, field, searchValue) {
  if (!Array.isArray(records) || records.length === 0) return [];
  if (!searchValue || String(searchValue).trim() === "") return records;

  const sorted = mergeSort(records, field, "ASC");
  const target = String(searchValue).toLowerCase().trim();
  const matchesTarget = (r) => {
    const val = String(r[field] ?? "").toLowerCase().trim();
    return val === target || val.includes(target);
  };

  let low = 0;
  let high = sorted.length - 1;
  let hit = -1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const midVal = String(sorted[mid][field] ?? "").toLowerCase().trim();
    if (midVal === target || midVal.includes(target)) {
      hit = mid;
      break;
    }
    if (midVal < target) low = mid + 1;
    else high = mid - 1;
  }

  if (hit === -1) return [];

  let left = hit;
  while (left > 0 && matchesTarget(sorted[left - 1])) left--;
  let right = hit;
  while (right + 1 < sorted.length && matchesTarget(sorted[right + 1])) right++;

  return sorted.slice(left, right + 1);
}

const FILTER_MAP = {
  in: filterInStock,
  in_stock: filterInStock,
  out: filterOutOfStock,
  out_of_stock: filterOutOfStock,
  low: filterLowStock,
  low_stock: filterLowStock,
  available: filterAvailable,
  unavailable: filterUnavailable,
  pending: filterPending,
  approved: filterApproved,
  declined: filterDeclined,
};

export function processTimberQuery(records, options = {}) {
  let result = Array.isArray(records) ? [...records] : [];

  if (options.search && options.search.trim() !== "") {
    if (options.searchField && options.searchField !== "all") {
      result = binarySearch(result, options.searchField, options.search);
    } else {
      const seen = new Set();
      result = [...binarySearch(result, "type", options.search), ...binarySearch(result, "size", options.search)].filter((item) => {
        const id = item.id || item.timber_id;
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      });
    }
  }

  const filterFn = options.filter && FILTER_MAP[options.filter.toLowerCase()];
  if (filterFn) {
    result = filterFn(result, options.threshold);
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
