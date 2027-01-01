// Writes the .env file that Docker Compose reads, with new random secrets.
// It never replaces an existing one.
import { randomBytes } from "node:crypto";
import fs from "node:fs";

const secret = (bytes) => randomBytes(bytes).toString("hex");

const settings = `# Made by "npm run docker:setup". Git ignores this file, so keep it that way.
JWT_SECRET=${secret(48)}
MONGO_PASSWORD=${secret(16)}
GRAFANA_PASSWORD=${secret(8)}
# Password of every demo account, such as admin@demo.test
DEMO_PASSWORD=${secret(6)}
`;

try {
  fs.writeFileSync(new URL("../.env", import.meta.url), settings, { flag: "wx" });
  console.log("Created .env with new passwords. Open it to see them.");
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.log(".env exists already, so it was not changed.");
}
