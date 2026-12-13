import { getPortfolioData } from "@/lib/data";
import { PortfolioShell } from "@/components/PortfolioShell";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPortfolioData();
  return <PortfolioShell data={data} />;
}
