import { createHash } from "crypto";
import { readFile } from "fs/promises";
import { unstable_cache } from "next/cache";
import { Client } from "ssh2";
import type { LabSnapshot } from "@/lib/labs";

/**
 * Reads the public snapshot from the monitor VM over SSH. The key in LAB_SSH_KEY
 * can do exactly one thing there: print one already-sanitised file. The VM's host
 * key is pinned, and without the pin nothing connects.
 *
 * Env: LAB_SSH_HOST, LAB_SSH_USER, LAB_SSH_KEY (\n allowed), LAB_SSH_HOSTKEY ("SHA256:...").
 * In development LAB_SNAPSHOT_FILE can point at a saved snapshot instead.
 */
async function fetchLab(): Promise<LabSnapshot> {
  if (process.env.NODE_ENV !== "production" && process.env.LAB_SNAPSHOT_FILE) {
    return JSON.parse(await readFile(process.env.LAB_SNAPSHOT_FILE, "utf8"));
  }
  const { LAB_SSH_HOST, LAB_SSH_USER, LAB_SSH_KEY, LAB_SSH_HOSTKEY } = process.env;
  if (!LAB_SSH_HOST || !LAB_SSH_USER || !LAB_SSH_KEY || !LAB_SSH_HOSTKEY) throw new Error("lab feed not configured");

  const out = await new Promise<string>((resolve, reject) => {
    const conn = new Client();
    let buf = "";
    const timer = setTimeout(() => {
      conn.destroy();
      reject(new Error("lab feed timed out"));
    }, 12000);
    const fail = (e: Error) => {
      clearTimeout(timer);
      conn.end();
      reject(e);
    };
    conn
      .on("ready", () =>
        conn.exec("public", (err, stream) => {
          if (err) return fail(err);
          stream.on("data", (d: Buffer) => (buf += d.toString("utf8")));
          stream.stderr.resume();
          stream.on("close", () => {
            clearTimeout(timer);
            conn.end();
            resolve(buf);
          });
        }),
      )
      .on("error", fail)
      .connect({
        host: LAB_SSH_HOST,
        username: LAB_SSH_USER,
        privateKey: LAB_SSH_KEY.replace(/\\n/g, "\n"),
        readyTimeout: 10000,
        algorithms: { serverHostKey: ["ssh-ed25519"] },
        hostVerifier: (key: Buffer) =>
          "SHA256:" + createHash("sha256").update(key).digest("base64").replace(/=+$/, "") === LAB_SSH_HOSTKEY,
      });
  });
  return JSON.parse(out);
}

// Shared across visitors and instances, so nobody can make the site hammer the VM
// with logins (query strings get past the CDN cache, but not past this one).
const cachedLab = unstable_cache(fetchLab, ["lab-feed"], { revalidate: 60 });

let inFlight: Promise<LabSnapshot> | null = null;
let failedAt = 0;

export async function readLab(): Promise<LabSnapshot> {
  if (process.env.NODE_ENV !== "production") return fetchLab();
  // Failures aren't cached above, so back off here.
  if (Date.now() - failedAt < 20000) throw new Error("lab feed backing off");
  inFlight ??= cachedLab()
    .catch((e) => {
      failedAt = Date.now();
      throw e;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}
