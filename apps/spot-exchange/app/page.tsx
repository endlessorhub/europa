import TradingInterface from "@/components/trading-interface"
import { Header } from "@europa/ui/atoms/header"

export default function Home() {
  return (
    <div className="min-h-screen bg-exchange-bg flex flex-col">
      {/* <h1 className="font-bold text-2xl underline text-primary">TESTING</h1> */}
      <h1 className="font-bold text-2xl underline text-red-500">TESTING</h1>
      <Header />
      <main className="flex-1">
        <TradingInterface />
      </main>
    </div>
  )
}
