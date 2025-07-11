"use client"

import { useState, useMemo } from "react"
import { ChevronDown, SortAsc, SortDesc } from "lucide-react"
import { Button } from "../atoms/button"
import {
  Command,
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
import { CryptoIcon } from "../icons/CryptoIcon"
import type { Asset } from "@europa/types"

type SortOption = "price" | "priceChange"
type SortDirection = "asc" | "desc"

interface AssetSelectorProps {
  selectedAsset: Asset
  onAssetChange: (asset: Asset) => void
  instruments: Asset[]
}

export default function AssetSelector({
  selectedAsset,
  onAssetChange,
  instruments
}: AssetSelectorProps) {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<SortOption>("price")
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc")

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

  const assets = instruments && instruments.length > 0 ? instruments : [selectedAsset]

  const sortedAssets = useMemo(() => {
    return [...assets]
      .filter((asset) => {
        if (!searchQuery) {
          return true
        }
        const query = searchQuery.toLowerCase().trim()
        return (
          asset.baseAsset.toLowerCase().includes(query) ||
          asset.name.toLowerCase().includes(query)
        )
      })
      .sort((a, b) => {
        let comparison = 0
        switch (sortBy) {
          case "price":
            comparison = a.price - b.price
            break
          case "priceChange":
            comparison = a.priceChangePercent - b.priceChangePercent
            break
        }
        return sortDirection === "asc" ? comparison : -comparison
      })
  }, [assets, searchQuery, sortBy, sortDirection])

  const formatNumber = (num: number, decimals = 2) => {
    return num.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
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
            <CryptoIcon
              symbol={selectedAsset.baseAsset}
              size={24}
              className="rounded-full"
            />
            {selectedAsset ? `${selectedAsset.baseAsset}/${selectedAsset.quoteAsset}` : "Select asset"}
            <ChevronDown className="h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[400px] p-0 bg-exchange-bg-lighter border-exchange-border">
          <Command className="bg-transparent" shouldFilter={false}>
            <div className="flex items-center border-b border-exchange-border px-3 py-2">
              <CommandInput
                placeholder="Search asset..."
                className="h-8 border-0 focus:ring-0 bg-transparent"
                value={searchQuery}
                onValueChange={setSearchQuery}
              />
            </div>

            <div className="flex items-center justify-between border-b border-exchange-border px-3 py-2 text-xs text-exchange-text-secondary bg-exchange-bg-lighter/50">
              <div className="flex-1 font-medium">Asset</div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => handleSortChange("price")}
                  className={`flex items-center gap-1 hover:text-exchange-text-primary transition-colors cursor-pointer font-medium ${sortBy === "price" ? "text-exchange-primary" : ""
                    }`}
                >
                  Price
                  {sortBy === "price" && (
                    sortDirection === "asc" ? <SortAsc className="h-3 w-3" /> : <SortDesc className="h-3 w-3" />
                  )}
                </button>
                <button
                  onClick={() => handleSortChange("priceChange")}
                  className={`flex items-center gap-1 hover:text-exchange-text-primary transition-colors cursor-pointer font-medium ${sortBy === "priceChange" ? "text-exchange-primary" : ""
                    }`}
                >
                  24h Change
                  {sortBy === "priceChange" && (
                    sortDirection === "asc" ? <SortAsc className="h-3 w-3" /> : <SortDesc className="h-3 w-3" />
                  )}
                </button>
              </div>
            </div>

            <CommandList>
              <CommandGroup>
                {sortedAssets.map((asset) => (
                  <CommandItem
                    key={asset.id}
                    value={asset.id.toString()}
                    onSelect={() => {
                      onAssetChange(asset)
                      setOpen(false)
                    }}
                    className={`hover:bg-exchange-bg-lightest ${selectedAsset.id === asset.id ? "selected-asset" : ""
                      }`}
                  >
                    <div className="flex items-center justify-between w-full py-1">
                      <div className="flex items-center flex-1">
                        <CryptoIcon
                          symbol={asset.baseAsset}
                          size={20}
                          className="rounded-full mr-2"
                        />
                        <span className="font-medium">{asset.baseAsset}</span>
                        <span className="text-exchange-text-secondary ml-1">/{asset.quoteAsset}</span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right w-[100px]">
                          <div className="text-sm font-medium">{formatNumber(asset.price)}</div>
                        </div>
                        <div className="text-right w-[70px]">
                          <div
                            className={`text-xs font-medium ${asset.priceChangePercent >= 0 ? "text-exchange-green" : "text-exchange-red"
                              }`}
                          >
                            {asset.priceChangePercent >= 0 ? "+" : ""}
                            {formatNumber(asset.priceChangePercent)}%
                            {asset.priceChange24h && (
                              <span className="ml-1 opacity-80">
                                ({asset.priceChangePercent >= 0 ? "+" : ""}{formatNumber(Math.abs(asset.priceChange24h), 2)})
                              </span>
                            )}
                          </div>
                        </div>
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
