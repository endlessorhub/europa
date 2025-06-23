import { NextResponse } from "next/server"
import Parser from "rss-parser"

// Define the structure of our news items
type CustomItem = {
  title: string
  link: string
  pubDate: string
  content?: string
  contentSnippet?: string
  isoDate?: string
  source: string
}

export async function GET() {
  try {
    const parser = new Parser<{ items: CustomItem[] }>()
    const newsItems: CustomItem[] = []

    // Fetch from multiple crypto news sources
    const sources = [
      { url: "https://cointelegraph.com/rss", name: "CoinTelegraph" },
      { url: "https://coindesk.com/arc/outboundfeeds/rss/", name: "CoinDesk" },
      { url: "https://decrypt.co/feed", name: "Decrypt" },
    ]

    // Fetch from all sources in parallel
    const results = await Promise.allSettled(
      sources.map(async (source) => {
        try {
          const feed = await parser.parseURL(source.url)
          return feed.items.map((item) => ({
            ...item,
            source: source.name,
          }))
        } catch (error) {
          console.error(`Error fetching from ${source.name}:`, error)
          return []
        }
      }),
    )

    // Combine all successful results
    results.forEach((result) => {
      if (result.status === "fulfilled") {
        newsItems.push(...result.value)
      }
    })

    // Sort by date (newest first) and limit to 20 items
    const sortedNews = newsItems
      .sort((a, b) => {
        const dateA = new Date(a.isoDate || a.pubDate || 0).getTime()
        const dateB = new Date(b.isoDate || b.pubDate || 0).getTime()
        return dateB - dateA
      })
      .slice(0, 20)

    return NextResponse.json(sortedNews)
  } catch (error) {
    console.error("Error in crypto news API:", error)
    return NextResponse.json({ error: "Failed to fetch crypto news" }, { status: 500 })
  }
}
