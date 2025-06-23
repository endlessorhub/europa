"use client"

import { useState, useEffect } from "react"
import { ExternalLink } from "lucide-react"
import { format } from "date-fns"

interface NewsItem {
  title: string
  link: string
  pubDate: string
  content?: string
  contentSnippet?: string
  isoDate?: string
  source: string
}

export default function LatestNews() {
  const [news, setNews] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchNews() {
      try {
        // In a real app, fetch from API
        // For now, use mock data
        setNews(getMockNews())
      } catch (error) {
        console.error("Error fetching news:", error)
        setNews(getMockNews())
      } finally {
        setLoading(false)
      }
    }

    fetchNews()
  }, [])

  function getMockNews(): NewsItem[] {
    return [
      {
        title: "Bitcoin Surges Past $50,000 as Institutional Interest Grows",
        link: "https://example.com/bitcoin-surges",
        pubDate: new Date().toISOString(),
        contentSnippet:
          "Bitcoin has surpassed the $50,000 mark for the first time in several months as institutional investors continue to show interest in the cryptocurrency.",
        source: "CryptoNews",
      },
      {
        title: "Ethereum Upgrade Scheduled for Next Month",
        link: "https://example.com/ethereum-upgrade",
        pubDate: new Date(Date.now() - 3600000).toISOString(),
        contentSnippet:
          "The Ethereum network is preparing for a major upgrade next month that aims to reduce gas fees and improve transaction throughput.",
        source: "BlockchainReport",
      },
      {
        title: "Regulatory Clarity Coming for Crypto Markets, Says SEC Chair",
        link: "https://example.com/regulatory-clarity",
        pubDate: new Date(Date.now() - 7200000).toISOString(),
        contentSnippet:
          "The SEC Chair has indicated that clearer regulations for cryptocurrency markets are on the horizon, potentially providing more certainty for investors.",
        source: "CryptoInsider",
      },
      {
        title: "Major Bank Launches Crypto Custody Service",
        link: "https://example.com/bank-crypto-custody",
        pubDate: new Date(Date.now() - 10800000).toISOString(),
        contentSnippet:
          "A major international bank has announced the launch of a cryptocurrency custody service, allowing institutional clients to securely store digital assets.",
        source: "FinanceDaily",
      },
      {
        title: "NFT Market Shows Signs of Recovery After Slump",
        link: "https://example.com/nft-recovery",
        pubDate: new Date(Date.now() - 14400000).toISOString(),
        contentSnippet:
          "The market for non-fungible tokens (NFTs) is showing signs of recovery after a prolonged slump, with trading volumes increasing over the past month.",
        source: "ArtTechNews",
      },
      {
        title: "New Decentralized Exchange Sets Trading Volume Record",
        link: "https://example.com/dex-record",
        pubDate: new Date(Date.now() - 18000000).toISOString(),
        contentSnippet:
          "A newly launched decentralized exchange has set a record for trading volume in its first week, highlighting continued interest in DeFi platforms.",
        source: "DeFiPulse",
      },
    ]
  }

  function formatDate(dateString: string) {
    try {
      const date = new Date(dateString)
      return format(date, "MMM d, h:mm a")
    } catch (e) {
      return "Recent"
    }
  }

  return (
    <div className="w-full h-full">
      <div className="h-full overflow-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-pulse text-exchange-text-secondary">Loading news...</div>
          </div>
        ) : (
          <div className="divide-y divide-exchange-border">
            {news.map((item, index) => (
              <div key={index} className="p-3 hover:bg-exchange-bg-lighter">
                <a href={item.link} target="_blank" rel="noopener noreferrer" className="block">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="text-sm font-medium line-clamp-2">{item.title}</h3>
                    <ExternalLink className="h-3.5 w-3.5 flex-shrink-0 ml-2 text-exchange-text-secondary" />
                  </div>
                  <p className="text-xs text-exchange-text-secondary line-clamp-2 mb-1">
                    {item.contentSnippet || "Read more..."}
                  </p>
                  <div className="flex justify-between items-center text-xs text-exchange-text-tertiary">
                    <span>{item.source}</span>
                    <span>{formatDate(item.pubDate || item.isoDate || "")}</span>
                  </div>
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
