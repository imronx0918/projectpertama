import { dokuEnabled } from "./doku";
import { ipaymuEnabled } from "./ipaymu";

/** Gerbang untuk pesanan baru: DOKU bila kuncinya terisi, lalu iPaymu; null = transfer manual. Pesanan lama tetap memakai gerbang asalnya. */
export const activeGateway = (): "DOKU" | "IPAYMU" | null => (dokuEnabled() ? "DOKU" : ipaymuEnabled() ? "IPAYMU" : null);
export const onlinePayEnabled = () => activeGateway() !== null;
export const GATEWAY_LABEL: Record<string, string> = { DOKU: "DOKU", IPAYMU: "iPaymu", MANUAL: "Transfer manual" };
