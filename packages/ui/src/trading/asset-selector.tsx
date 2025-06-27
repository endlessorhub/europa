"use client"

import { useState, useMemo } from "react"
import { Check, ChevronDown, Search, SortAsc, SortDesc } from "lucide-react"
import { Button } from "../atoms/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../atoms/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../atoms/popover"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem, DropdownMenuTrigger
} from "../atoms/dropdown-menu"
import type { Asset } from "@europa/types"

// Hook to get real instrument data (to be implemented in consuming app)
interface UseInstrumentsHook {
  instruments: Asset[]
  loading: boolean
  error: string | null
}

// Fallback static data for when real data isn't available
const fallbackAssets: Asset[] = [
  {
    id: "btc-eur",
    baseAsset: "BTC",
    quoteAsset: "EUR",
    name: "Bitcoin",
    price: 51243.67,
    priceChangePercent: 2.34,
    volume: 1243567.89,
    high24h: 52100.0,
    low24h: 50200.0,
    logo: "/crypto-logos/btc.png",
  },
  {
    id: "eth-eur",
    baseAsset: "ETH",
    quoteAsset: "EUR",
    name: "Ethereum",
    price: 2543.21,
    priceChangePercent: 1.56,
    volume: 987654.32,
    high24h: 2600.0,
    low24h: 2500.0,
    logo: "/crypto-logos/eth.png",
  },
  {
    id: "sol-eur",
    baseAsset: "SOL",
    quoteAsset: "EUR",
    name: "Solana",
    price: 143.78,
    priceChangePercent: 3.45,
    volume: 456789.12,
    high24h: 150.0,
    low24h: 140.0,
    logo: "/crypto-logos/sol.png",
  },
]

type SortOption = "name" | "price" | "priceChange" | "volume"
type SortDirection = "asc" | "desc"

interface AssetSelectorProps {
  selectedAsset: Asset
  onAssetChange: (asset: Asset) => void
  // Optional hook for real data - if not provided, uses fallback
  useInstruments?: () => UseInstrumentsHook
}

export default function AssetSelector({ 
  selectedAsset, 
  onAssetChange,
  useInstruments 
}: AssetSelectorProps) {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<SortOption>("name")
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc")

  // Use real data if hook provided, otherwise fallback
  const instrumentsData = useInstruments?.() || {
    instruments: fallbackAssets,
    loading: false,
    error: null
  }

  const { instruments, loading, error } = instrumentsData

  const toggleSortDirection = () => {
    setSortDirection(sortDirection === "asc" ? "desc" : "asc")
  }

  const handleSortChange = (option: SortOption) => {
    if (sortBy === option) {
      toggleSortDirection()
    } else {
      setSortBy(option)
      setSortDirection("asc")
    }
  }

  const sortedAssets = useMemo(() => {
    return [...instruments]
      .filter((asset) => {
        if (!searchQuery) return true
        return (
          asset.baseAsset.toLowerCase().includes(searchQuery.toLowerCase()) ||
          asset.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
      })
      .sort((a, b) => {
        let comparison = 0
        switch (sortBy) {
          case "name":
            comparison = a.name.localeCompare(b.name)
            break
          case "price":
            comparison = a.price - b.price
            break
          case "priceChange":
            comparison = a.priceChangePercent - b.priceChangePercent
            break
          case "volume":
            comparison = a.volume - b.volume
            break
        }
        return sortDirection === "asc" ? comparison : -comparison
      })
  }, [instruments, searchQuery, sortBy, sortDirection])

  const formatNumber = (num: number, decimals = 2) => {
    return num.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  }

  const formatVolume = (volume: number) => {
    if (volume >= 1000000000) {
      return `${(volume / 1000000000).toFixed(2)}B`
    } else if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(2)}M`
    } else if (volume >= 1000) {
      return `${(volume / 1000).toFixed(2)}K`
    }
    return volume.toFixed(2)
  }

  // Show loading state
  if (loading) {
    return (
      <div className="flex items-center">
        <Button
          variant="ghost"
          className="font-bold text-lg flex items-center gap-2 px-0 hover:bg-transparent"
        >
          <div className="w-6 h-6 rounded-full bg-exchange-bg-lighter animate-pulse"></div>
          {selectedAsset ? `${selectedAsset.baseAsset}/${selectedAsset.quoteAsset}` : "Loading..."}
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </div>
    )
  }

  return (
    <div className="flex items-center">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            role="combobox"
            aria-expanded={open}
            className="font-bold text-lg flex items-center gap-2 px-0 hover:bg-transparent"
          >
            <img
              src={selectedAsset.logo || `/crypto-logos/${selectedAsset.baseAsset.toLowerCase()}.svg`}
              alt={selectedAsset.baseAsset}
              className="w-6 h-6 rounded-full"
              onError={(e) => {
                // Fallback if image fails to load
                e.currentTarget.src = `/placeholder.svg?height=24&width=24`
              }}
            />
            {selectedAsset ? `${selectedAsset.baseAsset}/${selectedAsset.quoteAsset}` : "Select asset"}
            <ChevronDown className="h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[350px] p-0 bg-exchange-bg-lighter border-exchange-border">
          <Command className="bg-transparent">
            <div className="flex items-center border-b border-exchange-border px-3 py-2">
              <Search className="h-4 w-4 mr-2 text-exchange-text-secondary" />
              <CommandInput
                placeholder="Search asset..."
                className="h-8 border-0 focus:ring-0 bg-transparent"
                value={searchQuery}
                onValueChange={setSearchQuery}
              />
            </div>

            <div className="flex items-center justify-between border-b border-exchange-border px-3 py-1 text-xs text-exchange-text-secondary">
              <div className="flex-1">Asset</div>
              <div className="flex items-center justify-end space-x-4">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-6 px-1">
                      <span className="mr-1">Sort by</span>
                      {sortDirection === "asc" ? <SortAsc className="h-3 w-3" /> : <SortDesc className="h-3 w-3" />}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-exchange-bg-lighter border-exchange-border">
                    <DropdownMenuItem
                      onClick={() => handleSortChange("name")}
                      className={sortBy === "name" ? "text-exchange-primary" : ""}
                    >
                      Name
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleSortChange("price")}
                      className={sortBy === "price" ? "text-exchange-primary" : ""}
                    >
                      Price
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleSortChange("priceChange")}
                      className={sortBy === "priceChange" ? "text-exchange-primary" : ""}
                    >
                      24h Change
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleSortChange("volume")}
                      className={sortBy === "volume" ? "text-exchange-primary" : ""}
                    >
                      24h Volume
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <CommandList>
              <CommandEmpty>
                {error ? `Error: ${error}` : "No asset found."}
              </CommandEmpty>
              <CommandGroup>
                {sortedAssets.map((asset) => (
                  <CommandItem
                    key={asset.id}
                    value={asset.id}
                    onSelect={() => {
                      onAssetChange(asset)
                      setOpen(false)
                    }}
                    className="hover:bg-exchange-bg-lightest"
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center">
                        <img
                          src={asset.logo || `/crypto-logos/${asset.baseAsset.toLowerCase()}.svg`}
                          alt={asset.baseAsset}
                          className="w-5 h-5 rounded-full mr-2"
                          onError={(e) => {
                            // Fallback if image fails to load
                            e.currentTarget.src = `/placeholder.svg?height=20&width=20`
                          }}
                        />
                        <span className="font-medium">{asset.baseAsset}</span>
                        <span className="text-exchange-text-secondary ml-1">/{asset.quoteAsset}</span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <div className="text-sm">{formatNumber(asset.price)}</div>
                          <div
                            className={`text-xs ${
                              asset.priceChangePercent >= 0 ? "text-exchange-green" : "text-exchange-red"
                            }`}
                          >
                            {asset.priceChangePercent >= 0 ? "+" : ""}
                            {formatNumber(asset.priceChangePercent)}%
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-exchange-text-secondary">Vol</div>
                          <div className="text-xs">{formatVolume(asset.volume)}</div>
                        </div>
                        {selectedAsset.id === asset.id && <Check className="h-4 w-4 text-exchange-primary" />}
                      </div>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}
