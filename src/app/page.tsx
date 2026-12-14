import { connection } from "next/server";
import PositionSizeCalculator from "@/components/position-size-calculator";

export default async function Home() {
  await connection();
  const appEnv = process.env.APP_ENV ?? "not set";
  // Baked into the Docker image at build time (see Dockerfile); "dev" when running with npm run dev
  const appVersion = process.env.APP_VERSION ?? "dev";
  return <PositionSizeCalculator appEnv={appEnv} appVersion={appVersion} />;
}
