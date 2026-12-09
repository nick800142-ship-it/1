import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { IncomingMessage, ServerResponse } from "node:http";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  sweep: vi.fn(),
  reservations: vi.fn(),
  commissions: vi.fn(),
  inventory: vi.fn(),
  loadVault: vi.fn(),
  alert: vi.fn(),
}));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.createClient }));
vi.mock("../api/relayer", () => ({ sweepStuckSettlements: mocks.sweep, sweepPendingSettlementReservations: mocks.reservations, sweepPendingCommissions: mocks.commissions }));
vi.mock("../api/_hot-wallet-monitor.js", () => ({ monitorHotWalletInventory: mocks.inventory }));
vi.mock("../api/_onchain.js", () => ({ loadActiveSafeVault: mocks.loadVault }));
vi.mock("../api/_telegram.js", () => ({ recordSystemError: mocks.alert }));

import handler from "../api/cron/settle-sweep";

async function invoke(authorization?: string) {
  let statusCode = 200;
  const response = {
    set statusCode(value: number) { statusCode = value; },
    get statusCode() { return statusCode; },
    setHeader: vi.fn(),
    end: vi.fn(),
  } as unknown as ServerResponse;
  await handler({ headers: { authorization } } as IncomingMessage, response);
  return statusCode;
}

describe("settlement cron authorization", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("SUPABASE_URL", "https://example.invalid");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-service-key");
    vi.stubEnv("ADMIN_PRIVATE_KEY", "test-key");
    mocks.createClient.mockReturnValue({});
    mocks.sweep.mockResolvedValue({ attempted: 0, fixed: 0, pending: 0, stillFailing: [] });
    mocks.reservations.mockResolvedValue({});
    mocks.commissions.mockResolvedValue({});
    mocks.inventory.mockResolvedValue({});
    mocks.loadVault.mockResolvedValue(undefined);
    mocks.alert.mockResolvedValue(undefined);
  });
  afterEach(() => vi.unstubAllEnvs());

  it("fails closed when the cron secret is absent", async () => {
    vi.stubEnv("CRON_SECRET", "");
    expect(await invoke()).toBe(503);
    expect(mocks.createClient).not.toHaveBeenCalled();
    expect(mocks.sweep).not.toHaveBeenCalled();
  });
  it("rejects missing and incorrect credentials", async () => {
    vi.stubEnv("CRON_SECRET", "test-secret");
    expect(await invoke()).toBe(401);
    expect(await invoke("Bearer wrong")).toBe(401);
    expect(mocks.sweep).not.toHaveBeenCalled();
  });
  it("permits an authorized scheduled sweep", async () => {
    vi.stubEnv("CRON_SECRET", "test-secret");
    expect(await invoke("Bearer test-secret")).toBe(200);
    expect(mocks.loadVault).toHaveBeenCalledOnce();
    expect(mocks.sweep).toHaveBeenCalledOnce();
    expect(mocks.reservations).toHaveBeenCalledOnce();
  });
});
