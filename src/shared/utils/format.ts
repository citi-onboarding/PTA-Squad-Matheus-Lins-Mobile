/**
 * Brazilian formatting of ERP amounts and fetch times (RN-13, manager-home
 * MH-02, MH-06, MH-07). Built by hand instead of `Intl`, so Hermes, web, and
 * Jest print the same characters. The minus sign is U+2212.
 */

const MINUS = "−";

const pad2 = (value: number) => String(value).padStart(2, "0");

function groupThousands(digits: string) {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** `R$ 1.234,56` from integer cents; negative amounts start with `−`. */
export function formatBRL(cents: number) {
  const absolute = Math.abs(Math.round(cents));
  const reais = groupThousands(String(Math.floor(absolute / 100)));
  const amount = `R$ ${reais},${pad2(absolute % 100)}`;
  return cents < 0 ? `${MINUS}${amount}` : amount;
}

/** `+R$ 1.234,56`, `−R$ 500,00`, or `R$ 0,00` for no change. */
export function formatSignedBRL(cents: number) {
  return cents > 0 ? `+${formatBRL(cents)}` : formatBRL(cents);
}

/** `+11,1%`, `−4,2%`, or `0,0%`: one decimal place with a comma. */
export function formatSignedPercent(value: number) {
  const tenths = Math.round(Math.abs(value) * 10);
  const text = `${String(Math.floor(tenths / 10))},${String(tenths % 10)}%`;
  if (tenths === 0) return text;
  return value > 0 ? `+${text}` : `${MINUS}${text}`;
}

/** `HH:mm` in the device's local time. */
export function formatTime(date: Date | string) {
  const value = new Date(date);
  return `${pad2(value.getHours())}:${pad2(value.getMinutes())}`;
}

/** `dd/MM/yyyy` in the device's local time. */
export function formatDate(date: Date | string) {
  const value = new Date(date);
  return `${pad2(value.getDate())}/${pad2(value.getMonth() + 1)}/${String(value.getFullYear())}`;
}

/** `dd/MM/yyyy HH:mm` in the device's local time. */
export function formatDateTime(date: Date | string) {
  const value = new Date(date);
  const day = `${pad2(value.getDate())}/${pad2(value.getMonth() + 1)}`;
  return `${day}/${String(value.getFullYear())} ${formatTime(value)}`;
}
