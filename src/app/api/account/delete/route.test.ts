import { describe, it, expect, vi, beforeEach } from "vitest";

const authMock = {
  verifyIdToken: vi.fn(),
  revokeRefreshTokens: vi.fn().mockResolvedValue(undefined),
  deleteUser: vi.fn().mockResolvedValue(undefined),
};
const logAdd = vi.fn().mockResolvedValue({ id: "log1" });

vi.mock("@/lib/firebase/admin", () => ({
  getAdminAuth: () => authMock,
  getAdminDb: () => ({ collection: () => ({ add: logAdd }) }),
}));

const purge = vi.fn().mockResolvedValue({
  sessionsUnlinked: 0,
  guestAccessRemoved: 0,
  ordersDeleted: 1,
  ordersAnonymized: 1,
});
vi.mock("@/lib/account/deleteAccount", () => ({ purgeUserData: purge }));

const req = (token?: string) =>
  new Request("http://test/api/account/delete", {
    method: "POST",
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });

const nowSec = () => Math.floor(Date.now() / 1000);

describe("POST /api/account/delete", () => {
  beforeEach(() => {
    authMock.verifyIdToken.mockReset();
    authMock.deleteUser.mockClear();
    purge.mockClear();
    logAdd.mockClear();
  });

  it("exige token", async () => {
    const { POST } = await import("./route");
    expect((await POST(req())).status).toBe(401);
  });

  it("exige reautenticação recente", async () => {
    authMock.verifyIdToken.mockResolvedValue({ uid: "u1", auth_time: nowSec() - 3600 });
    const { POST } = await import("./route");
    const res = await POST(req("t"));
    expect(res.status).toBe(401);
    expect((await res.json()).error).toBe("reauth-required");
    expect(authMock.deleteUser).not.toHaveBeenCalled();
  });

  it("recusa contas admin", async () => {
    authMock.verifyIdToken.mockResolvedValue({ uid: "a", isAdmin: true, auth_time: nowSec() });
    const { POST } = await import("./route");
    expect((await POST(req("t"))).status).toBe(403);
    expect(purge).not.toHaveBeenCalled();
  });

  it("apaga dados, regista sem identificadores e apaga a conta", async () => {
    authMock.verifyIdToken.mockResolvedValue({ uid: "u1", email: "a@b.pt", auth_time: nowSec() });
    const { POST } = await import("./route");
    const res = await POST(req("t"));
    expect(res.status).toBe(200);
    expect(purge).toHaveBeenCalledWith(expect.anything(), "u1", expect.any(Number));
    const logged = logAdd.mock.calls[0][0];
    expect(JSON.stringify(logged)).not.toContain("u1");
    expect(JSON.stringify(logged)).not.toContain("a@b.pt");
    expect(authMock.deleteUser).toHaveBeenCalledWith("u1");
  });
});
