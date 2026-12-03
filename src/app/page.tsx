import { connection } from "next/server";
import PositionSizeCalculator from "@/components/position-size-calculator";

export default async function Home() {
  await connection();
  const appEnv = process.env.APP_ENV ?? "not set";
  return <PositionSizeCalculator appEnv={appEnv} />;
}
