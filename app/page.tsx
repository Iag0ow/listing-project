"use client"

import { useState } from "react"
import { CollectionBrowser } from "@/components/collection-browser"
import { AddEntryButton } from "@/components/add-entry-button"
import { DashboardOverview } from "@/components/dashboard-overview"

export default function HomePage() {
  const [refreshKey, setRefreshKey] = useState(0)

  const handleItemAdded = () => {
    setRefreshKey((prev) => prev + 1)
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Minha Coleção</h1>
            <p className="text-muted-foreground">Organize seus animes, mangás e manhwas</p>
          </div>
          <AddEntryButton onItemAdded={handleItemAdded} />
        </div>
        <DashboardOverview key={`dashboard-${refreshKey}`} />
        <CollectionBrowser key={`collection-${refreshKey}`} />
      </div>
    </main>
  )
}
