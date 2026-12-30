export const INVALID_CAPACITY_MESSAGE =
  'Vui lòng nhập số người dự họp là số nguyên dương (từ 1 trở lên).';

export function parseMinCapacity(raw) {
  if (raw === null || raw === undefined) {
    return {valid: true, value: null, error: ''};
  }

  const trimmed = String(raw).trim();
  if (trimmed === '') {
    return {valid: true, value: null, error: ''};
  }

  if (!/^\d+$/.test(trimmed)) {
    return {valid: false, value: null, error: INVALID_CAPACITY_MESSAGE};
  }

  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return {valid: false, value: null, error: INVALID_CAPACITY_MESSAGE};
  }

  return {valid: true, value: parsed, error: ''};
}
