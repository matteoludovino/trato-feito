import { prepareDatabase } from "../scripts/prepare-db.ts";

export default async function setup() {
  await prepareDatabase(
    process.env["TEST_DATABASE_URL"] ?? "postgresql://tratofeito:tratofeito@localhost:5439/tratofeito_test",
  );
}
