import { describe, expect, it } from "vitest";
import { readConfig, resolveListenTarget } from "./env.js";

describe("API listen target", () => {
  it("uses a TCP port locally", () => {
    expect(resolveListenTarget(readConfig({ NODE_ENV: "test", PORT: "3000" }))).toEqual({ host: "127.0.0.1", port: 3000 });
  });

  it("accepts the Cityhost socket path through PORT", () => {
    const path = "/var/www/ch5e4ff3dd/.system/nodejs/kapelou.test/socket";
    expect(resolveListenTarget(readConfig({ NODE_ENV: "production", PORT: path }))).toEqual({ path });
  });

  it("prefers an explicit SOCKET_PATH", () => {
    const path = "/var/run/kapelou.sock";
    expect(resolveListenTarget(readConfig({ NODE_ENV: "production", PORT: "3000", SOCKET_PATH: path }))).toEqual({ path });
  });
});
