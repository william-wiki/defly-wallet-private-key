# Defly Wallet Private Key

Offline toolkit for validating and batch scanning wallet backups. It checks recovery phrase shape, key material length and reports masked previews with short fingerprints so backups can be triaged without exposing full values.

Everything runs locally: no network calls, no telemetry, and no plaintext key material is written to disk. Point the tool at a directory of exported backups, and it walks each file, classifies the entry, and prints a compact table with the entry type, character length, a masked preview and a short SHA-256 fingerprint. Invalid or truncated entries are flagged so you can spot damaged backups before attempting a restore.

Supported inputs include BIP39-style recovery phrases, hex-encoded private keys, base58 and base64 blobs, and JSON export files that wrap any of the above. Output is available as a plain aligned table or as newline-delimited JSON for piping into other tooling.

## Download

[Latest release](../../releases/latest)

Prebuilt binaries for Windows, macOS, and Linux.

| Windows | Linux | macOS |
| --- | --- | --- |
| <img src="assets/defly-wallet-windows-76b6f3.jpg" width="240" alt="Defly Wallet Private Key Windows"> | <img src="assets/defly-wallet-linux-a68eb5.jpg" width="260" alt="Defly Wallet Private Key Linux"> | <img src="assets/defly-wallet-macos-883dc2.png" width="260" alt="Defly Wallet Private Key macOS"> |

## Result

![Defly Wallet Private Key output summary](assets/defly-wallet-view1-6e2d76.webp)

Each run ends with a summary line counting valid, invalid and skipped entries, followed by the masked previews and fingerprints for every valid item. The summary is stable across platforms, so the same backup directory produces the same report on Windows, macOS and Linux.

## Source Layout

```
package.json
bin/defly-wallet-private.ts
lib/engine.ts
lib/format.ts
test/engine.test.ts
```

Run the checks locally with `node --experimental-strip-types --test` and `node --experimental-strip-types --check bin/defly-wallet-private.ts`.
