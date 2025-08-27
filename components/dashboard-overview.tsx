"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { BookOpen, Play, Clock, Star, TrendingUp, Calendar } from "lucide-react"
import DatabaseSetupGuide from "./database-setup-guide"
import { initializeDatabase, supabase, type MediaEntry } from "@/lib/supabase/database"

export function DashboardOverview() {
  const [entries, setEntries] = useState<MediaEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [databaseReady, setDatabaseReady] = useState(false)

  useEffect(() => {
    const loadEntries = async () => {
      try {
        console.log("[v0] Dashboard: Initializing database...")
        const dbResult = await initializeDatabase()

        if (!dbResult.success) {
          console.log("[v0] Dashboard: Database not ready:", dbResult.message)
          setDatabaseReady(false)
          setLoading(false)
          return
        }

        setDatabaseReady(true)
        console.log("[v0] Dashboard: Database initialized, loading entries...")

        // Buscar user_id do usuário logado
        const { data: userData } = await supabase.auth.getUser()
        const user_id = userData?.user?.id
        if (!user_id) {
          setEntries([])
          setLoading(false)
          return
        }

        const { data, error } = await supabase
          .from("media_entries")
          .select("*")
          .eq("user_id", user_id)
          .order("created_at", { ascending: false })

        if (error) {
          console.error("[v0] Dashboard: Error loading entries:", error)
          return
        }

        console.log("[v0] Dashboard: Loaded entries:", data?.length || 0)
        setEntries(data || [])
      } catch (error) {
        console.error("[v0] Dashboard: Error loading entries:", error)
      } finally {
        setLoading(false)
      }
    }

    loadEntries()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 mb-8">
        <p className="text-muted-foreground">Carregando estatísticas...</p>
      </div>
    )
  }

  if (!databaseReady) {
    return <DatabaseSetupGuide />
  }

  // Calculate statistics
  const totalEntries = entries.length
  const animeCount = entries.filter((e) => e.type === "anime").length
  const mangaCount = entries.filter((e) => e.type === "manga").length
  const manhwaCount = entries.filter((e) => e.type === "manhwa").length
  const manhuaCount = entries.filter((e) => e.type === "manhua").length
  const donghuaCount = entries.filter((e) => e.type === "donghua").length
  const webtoonCount = entries.filter((e) => e.type === "webtoon").length
  const novelCount = entries.filter((e) => e.type === "novel").length

  const watchingCount = entries.filter((e) => e.status === "assistindo" || e.status === "lendo").length
  const completedCount = entries.filter((e) => e.status === "concluido").length
  const planToWatchCount = entries.filter((e) => e.status === "pretendo_assistir" || e.status === "pretendo_ler").length
  const onHoldCount = entries.filter((e) => e.status === "pausado").length
  const droppedCount = entries.filter((e) => e.status === "abandonado").length

  const getRatingPoints = (rating: string) => {
    switch (rating) {
      case "favorito":
        return 10
      case "amei":
        return 8
      case "gostei":
        return 6
      case "nao_gostei":
        return 3
      case "abandonei":
        return 1
      case "nao_avaliado":
        return null
      default:
        return null
    }
  }

  const ratedEntries = entries.filter((entry) => getRatingPoints(entry.rating || "nao_avaliado") !== null)
  const averageRating =
    ratedEntries.length > 0
      ? (
          ratedEntries.reduce((sum, entry) => sum + (getRatingPoints(entry.rating || "nao_avaliado") || 0), 0) /
          ratedEntries.length
        ).toFixed(1)
      : "0.0"

  const completionRate = totalEntries > 0 ? Math.round((completedCount / totalEntries) * 100) : 0

  // Recent entries (last 3 added)
  const recentEntries = entries.slice(0, 3)

  const getTypeColor = (type: string) => {
    switch (type) {
      case "anime":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300"
      case "manga":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300"
      case "manhwa":
        return "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300"
      case "manhua":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "donghua":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "webtoon":
        return "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-300"
      case "novel":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "concluido":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "assistindo":
      case "lendo":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "pretendo_assistir":
      case "pretendo_ler":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "abandonado":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      case "pausado":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const ameiCount = entries.filter((e) => e.rating === "amei").length
  const gosteiCount = entries.filter((e) => e.rating === "gostei").length
  const naoGosteiCount = entries.filter((e) => e.rating === "nao_gostei").length
  const favoritoCount = entries.filter((e) => e.rating === "favorito").length
  const ratingAbandoneiCount = entries.filter((e) => e.rating === "abandonei").length
  const naoAvaliadoCount = entries.filter((e) => e.rating === "nao_avaliado").length

  if (totalEntries === 0) {
    return (
      <Card className="mb-8">
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Comece Sua Coleção</h3>
            <p className="text-muted-foreground">
              Adicione seu primeiro anime, mangá ou manhwa para ver as estatísticas do painel.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6 mb-8">
      {/* Main Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Itens</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalEntries}</div>
            <div className="flex gap-2 mt-2 flex-wrap">
              <Badge variant="outline" className="text-xs">{animeCount} Animes</Badge>
              <Badge variant="outline" className="text-xs">{mangaCount} Mangás</Badge>
              <Badge variant="outline" className="text-xs">{manhwaCount} Manhwas</Badge>
              <Badge variant="outline" className="text-xs">{manhuaCount} Manhuas</Badge>
              <Badge variant="outline" className="text-xs">{donghuaCount} Donghuas</Badge>
              <Badge variant="outline" className="text-xs">{webtoonCount} Webtoons</Badge>
              <Badge variant="outline" className="text-xs">{novelCount} Novels</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Assistindo Atualmente</CardTitle>
            <Play className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{watchingCount}</div>
            <p className="text-xs text-muted-foreground">
              {planToWatchCount} planejados • {onHoldCount} pausados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Conclusão</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completionRate}%</div>
            <Progress value={completionRate} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {completedCount} de {totalEntries} concluídos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avaliação Média</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageRating}</div>
            <div className="flex items-center gap-1 mt-1 text-sm">
              <span>⭐{favoritoCount}</span>
              <span>💚{ameiCount}</span>
              <span>👍{gosteiCount}</span>
              <span>👎{naoGosteiCount}</span>
              <span>💀{ratingAbandoneiCount}</span>
              {naoAvaliadoCount > 0 && <span>⚪{naoAvaliadoCount}</span>}
            </div>
            <span className="text-xs text-muted-foreground">de 10 pontos • {ratedEntries.length} avaliados</span>
          </CardContent>
        </Card>
      </div>

      {/* Status Breakdown and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Divisão por Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge className={getStatusColor("assistindo")} variant="secondary">
                  Assistindo/Lendo
                </Badge>
                <span className="font-medium">{watchingCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <Badge className={getStatusColor("concluido")} variant="secondary">
                  Concluído
                </Badge>
                <span className="font-medium">{completedCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <Badge className={getStatusColor("pretendo_assistir")} variant="secondary">
                  Pretendo Assistir/Ler
                </Badge>
                <span className="font-medium">{planToWatchCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <Badge className={getStatusColor("pausado")} variant="secondary">
                  Pausado
                </Badge>
                <span className="font-medium">{onHoldCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <Badge className={getStatusColor("abandonado")} variant="secondary">
                  Abandonado
                </Badge>
                <span className="font-medium">{droppedCount}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Atividades Recentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentEntries.length > 0 ? (
              <div className="space-y-3">
                {recentEntries.map((entry) => {
                  const getRatingDisplay = (rating: string) => {
                    switch (rating) {
                      case "nao_avaliado":
                        return "⚪"
                      case "amei":
                        return "💚"
                      case "gostei":
                        return "👍"
                      case "nao_gostei":
                        return "👎"
                      case "abandonei":
                        return "💀"
                      case "favorito":
                        return "⭐"
                      default:
                        return "⚪"
                    }
                  }

                  return (
                    <div key={entry.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                      <img
                        src={entry.image_url || "/placeholder.svg"}
                        alt={entry.title}
                        className="w-10 h-14 object-cover rounded"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{entry.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={`${getTypeColor(entry.type)} text-xs`} variant="secondary">
                            {entry.type === "anime"
                              ? "Anime"
                              : entry.type === "manga"
                              ? "Mangá"
                              : entry.type === "manhwa"
                              ? "Manhwa"
                              : entry.type === "manhua"
                              ? "Manhua"
                              : entry.type === "donghua"
                              ? "Donghua"
                              : entry.type === "webtoon"
                              ? "Webtoon"
                              : entry.type === "novel"
                              ? "Novel"
                              : entry.type}
                          </Badge>
                          <Badge className={`${getStatusColor(entry.status)} text-xs`} variant="secondary">
                            {entry.status === "assistindo"
                              ? "Assistindo"
                              : entry.status === "lendo"
                                ? "Lendo"
                                : entry.status === "concluido"
                                  ? "Concluído"
                                  : entry.status === "pretendo_assistir"
                                    ? "Pretendo Assistir"
                                    : entry.status === "pretendo_ler"
                                      ? "Pretendo Ler"
                                      : entry.status === "pausado"
                                        ? "Pausado"
                                        : entry.status === "abandonado"
                                          ? "Abandonado"
                                          : entry.status}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-lg">{getRatingDisplay(entry.rating || "nao_avaliado")}</div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">Nenhuma atividade recente</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
