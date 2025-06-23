"use client"

import { useState } from "react"
import { Tabs, TabsList, TabsTrigger } from "../atoms/tabs"
import { Button } from "../atoms/button"
import { Input } from "../atoms/input"
import { Label } from "../atoms/label"
import { Slider } from "../atoms/slider"
import { Switch } from "../atoms/switch"

interface OrderPlacementProps {
  symbol: string
  baseAsset: string
  quoteAsset: string
  currentPrice: number
}

export default function OrderPlacement({ symbol, baseAsset, quoteAsset, currentPrice }: OrderPlacementProps) {
  const [orderType, setOrderType] = useState<"limit" | "market">("limit")
  const [price, setPrice] = useState(currentPrice.toString())
  const [amount, setAmount] = useState("")
  const [total, setTotal] = useState("")
  const [sliderValue, setSliderValue] = useState([0])
  const [advancedMode, setAdvancedMode] = useState(false)

  // Update price when currentPrice changes
  useState(() => {
    setPrice(currentPrice.toString())
  })

  const handlePriceChange = (value: string) => {
    setPrice(value)
    if (amount && !isNaN(Number.parseFloat(amount)) && !isNaN(Number.parseFloat(value))) {
      setTotal((Number.parseFloat(amount) * Number.parseFloat(value)).toFixed(2))
    }
  }

  const handleAmountChange = (value: string) => {
    setAmount(value)
    if (price && !isNaN(Number.parseFloat(price)) && !isNaN(Number.parseFloat(value))) {
      setTotal((Number.parseFloat(value) * Number.parseFloat(price)).toFixed(2))

      // Update slider
      if (Number.parseFloat(value) > 0) {
        // Assuming max amount is 1 for demo purposes
        setSliderValue([Math.min(Number.parseFloat(value), 1) * 100])
      } else {
        setSliderValue([0])
      }
    }
  }

  const handleTotalChange = (value: string) => {
    setTotal(value)
    if (price && !isNaN(Number.parseFloat(price)) && Number.parseFloat(price) > 0 && !isNaN(Number.parseFloat(value))) {
      const newAmount = (Number.parseFloat(value) / Number.parseFloat(price)).toFixed(6)
      setAmount(newAmount)

      // Update slider
      if (Number.parseFloat(newAmount) > 0) {
        // Assuming max amount is 1 for demo purposes
        setSliderValue([Math.min(Number.parseFloat(newAmount), 1) * 100])
      } else {
        setSliderValue([0])
      }
    }
  }

  const handleSliderChange = (value: number[]) => {
    setSliderValue(value)

    // Assuming max amount is 1 for demo purposes
    const newAmount = (value[0] ?? 1 / 100).toFixed(6)
    setAmount(newAmount)

    if (price && !isNaN(Number.parseFloat(price))) {
      setTotal((Number.parseFloat(newAmount) * Number.parseFloat(price)).toFixed(2))
    }
  }

  const handleBuy = () => {
    alert(`Buy order placed: ${amount} ${baseAsset} at ${price} ${quoteAsset}`)
    // In a real app, you would send this to your API
  }

  const handleSell = () => {
    alert(`Sell order placed: ${amount} ${baseAsset} at ${price} ${quoteAsset}`)
    // In a real app, you would send this to your API
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between px-3 py-1">
        <div className="flex items-center space-x-2">
          <span className="text-xs text-exchange-text-secondary">Advanced</span>
          <Switch id="advanced-mode" checked={advancedMode} onCheckedChange={setAdvancedMode} className="scale-75" />
        </div>
      </div>

      <div className="p-3 flex-1">
        <Tabs defaultValue="limit" className="w-full">
          <TabsList className="w-full grid grid-cols-2 mb-4 bg-exchange-bg-light h-8">
            <TabsTrigger value="limit" onClick={() => setOrderType("limit")} className="exchange-tab h-8 text-xs">
              Limit
            </TabsTrigger>
            <TabsTrigger value="market" onClick={() => setOrderType("market")} className="exchange-tab h-8 text-xs">
              Market
            </TabsTrigger>
          </TabsList>

          <div className="space-y-3">
            {orderType === "limit" && (
              <div className="space-y-1">
                <Label htmlFor="price" className="text-xs text-exchange-text-secondary">
                  Price ({quoteAsset})
                </Label>
                <Input
                  id="price"
                  type="number"
                  value={price}
                  onChange={(e) => handlePriceChange(e.target.value)}
                  step="0.01"
                  min="0"
                  className="exchange-input h-8 text-sm"
                />
              </div>
            )}

            <div className="space-y-1">
              <Label htmlFor="amount" className="text-xs text-exchange-text-secondary">
                Amount ({baseAsset})
              </Label>
              <Input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                step="0.000001"
                min="0"
                className="exchange-input h-8 text-sm"
              />
            </div>

            <div>
              <Slider value={sliderValue} onValueChange={handleSliderChange} max={100} step={1} className="py-3" />
              <div className="flex justify-between text-xs text-exchange-text-secondary">
                <span>0%</span>
                <span>25%</span>
                <span>50%</span>
                <span>75%</span>
                <span>100%</span>
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="total" className="text-xs text-exchange-text-secondary">
                Total ({quoteAsset})
              </Label>
              <Input
                id="total"
                type="number"
                value={total}
                onChange={(e) => handleTotalChange(e.target.value)}
                step="0.01"
                min="0"
                className="exchange-input h-8 text-sm"
              />
            </div>

            {advancedMode && (
              <div className="pt-2 space-y-3 border-t border-exchange-border">
                <div className="space-y-1">
                  <Label htmlFor="stop-price" className="text-xs text-exchange-text-secondary">
                    Stop Price ({quoteAsset})
                  </Label>
                  <Input
                    id="stop-price"
                    type="number"
                    placeholder="Optional"
                    step="0.01"
                    min="0"
                    className="exchange-input h-8 text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="time-in-force" className="text-xs text-exchange-text-secondary">
                    Time In Force
                  </Label>
                  <select
                    id="time-in-force"
                    className="w-full h-8 px-3 py-1 text-sm rounded-md bg-exchange-bg-lighter border border-exchange-border focus:border-exchange-primary"
                  >
                    <option value="GTC">Good Till Canceled</option>
                    <option value="IOC">Immediate or Cancel</option>
                    <option value="FOK">Fill or Kill</option>
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-2">
              <Button
                onClick={handleBuy}
                className="w-full bg-exchange-green hover:bg-exchange-green/90 text-black font-medium"
              >
                Buy {baseAsset}
              </Button>
              <Button
                onClick={handleSell}
                className="w-full bg-exchange-red hover:bg-exchange-red/90 text-white font-medium"
              >
                Sell {baseAsset}
              </Button>
            </div>
          </div>
        </Tabs>
      </div>
    </div>
  )
}
