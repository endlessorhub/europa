import { Clock, Star } from "lucide-react"
import { Button } from "./button"
import { Tabs, TabsList, TabsTrigger } from "./tabs"
import AssetSelector from "../trading/asset-selector"
import AssetsOverview from "../trading/assets-overview"
import type { Asset } from "@europa/types"

interface UseInstrumentsHook {
  instruments: Asset[]
  loading: boolean
  error: string | null
}

interface SubHeaderProps {
  selectedAsset: Asset
  onAssetChange: (asset: Asset) => void
  useInstruments?: () => UseInstrumentsHook
}

export function SubHeader({ selectedAsset, onAssetChange, useInstruments }: SubHeaderProps) {
  return (
    <div className="w-full border-b border-exchange-border bg-exchange-bg-light">
      <div className="container px-4">
        <div className="flex md:flex-row items-start md:items-center justify-between py-2">
          <div className="flex items-center gap-4">
            <AssetSelector 
              selectedAsset={selectedAsset} 
              onAssetChange={onAssetChange}
              useInstruments={useInstruments}
            />
            <AssetsOverview selectedAsset={selectedAsset} />
          </div>

          <div className="flex items-center gap-2 mt-2 md:mt-0">
            <Button variant="ghost" size="sm" className="text-exchange-text-secondary">
              <Star className="h-4 w-4 mr-1" />
              Favorite
            </Button>
            <Button variant="ghost" size="sm" className="text-exchange-text-secondary">
              <Clock className="h-4 w-4 mr-1" />
              24h
            </Button>
          </div>
        </div>

        <Tabs defaultValue="spot" className="w-full">
          <TabsList className="bg-transparent p-0 h-auto border-b border-exchange-border w-full justify-start">
            <TabsTrigger
              value="spot"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-exchange-primary bg-transparent px-4 py-2 data-[state=active]:bg-transparent"
            >
              Spot
            </TabsTrigger>
            <TabsTrigger
              value="margin"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-exchange-primary bg-transparent px-4 py-2 data-[state=active]:bg-transparent"
            >
              Margin
            </TabsTrigger>
            <TabsTrigger
              value="futures"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-exchange-primary bg-transparent px-4 py-2 data-[state=active]:bg-transparent"
            >
              Futures
            </TabsTrigger>
            <TabsTrigger
              value="options"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-exchange-primary bg-transparent px-4 py-2 data-[state=active]:bg-transparent"
            >
              Options
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </div>
  )
}
