import TradingInterface from "@/components/trading-interface";
import { Header } from "@europa/ui/atoms/header";

export default function Home() {
  return (
    <div className="min-h-screen bg-exchange-bg flex flex-col">
      <Header />
      <main className="flex-1">
        <TradingInterface />
      </main>
    </div>
  );
}
