"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Search, Edit, Trash2 } from "lucide-react"
import { EntryFormModal } from "./entry-form-modal"
import DatabaseSetupGuide from "./database-setup-guide"
import type { MediaEntry } from "@/lib/supabase/client"
import { initializeDatabase, supabase } from "@/lib/supabase/database"

export function CollectionBrowser({ onRefresh }: { onRefresh?: () => void }) {
  const [entries, setEntries] = useState<MediaEntry[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<string>("all")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [filterRating, setFilterRating] = useState<string>("all")
  const [editingEntry, setEditingEntry] = useState<MediaEntry | undefined>()
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [databaseReady, setDatabaseReady] = useState(false)

  useEffect(() => {
    const loadEntries = async () => {
      try {
        console.log("[v0] Initializing database...")
        const dbResult = await initializeDatabase()

        if (!dbResult.success) {
          console.log("[v0] Database not ready:", dbResult.message)
          setDatabaseReady(false)
          setLoading(false)
          return
        }

        setDatabaseReady(true)
        console.log("[v0] Database initialized, loading entries...")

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
          console.error("[v0] Error loading entries:", error)
          return
        }

        console.log("[v0] Loaded entries:", data?.length || 0)
        setEntries(data || [])
      } catch (error) {
        console.error("[v0] Error loading entries:", error)
      } finally {
        setLoading(false)
      }
    }

    loadEntries()
  }, [])

  const filteredEntries = entries.filter((entry) => {
    const matchesSearch = entry.title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === "all" || entry.type === filterType
    const matchesStatus = filterStatus === "all" || entry.status === filterStatus
    const matchesRating = filterRating === "all" || entry.rating === filterRating
    return matchesSearch && matchesType && matchesStatus && matchesRating
  })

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

  const handleEdit = (entry: MediaEntry) => {
    setEditingEntry(entry)
    setIsEditModalOpen(true)
  }

  const handleSave = async (updatedEntry: MediaEntry) => {
    try {
      // Buscar user_id do usuário logado
      const { data: userData } = await supabase.auth.getUser()
      const user_id = userData?.user?.id
      if (!user_id) {
        alert("Usuário não autenticado.")
        return
      }
      if (updatedEntry.id && entries.find((e) => e.id === updatedEntry.id)) {
        const { error } = await supabase
          .from("media_entries")
          .update({
            title: updatedEntry.title,
            type: updatedEntry.type,
            status: updatedEntry.status,
            rating: updatedEntry.rating,
            progress: updatedEntry.progress,
            total_episodes: updatedEntry.total_episodes,
            genres: updatedEntry.genres,
            synopsis: updatedEntry.synopsis,
            image_url: updatedEntry.image_url,
            user_id,
          })
          .eq("id", updatedEntry.id)
          .eq("user_id", user_id)

        if (error) throw error

        setEntries((prev) => prev.map((entry) => (entry.id === updatedEntry.id ? updatedEntry : entry)))
        if (onRefresh) onRefresh();
      } else {
        const { data, error } = await supabase
          .from("media_entries")
          .insert({
            title: updatedEntry.title,
            type: updatedEntry.type,
            status: updatedEntry.status,
            rating: updatedEntry.rating,
            progress: updatedEntry.progress,
            total_episodes: updatedEntry.total_episodes,
            genres: updatedEntry.genres,
            synopsis: updatedEntry.synopsis,
            image_url: updatedEntry.image_url,
            user_id,
          })
          .select()
          .single()

        if (error) throw error

        setEntries((prev) => [data, ...prev])
      }
    } catch (error) {
      console.error("Error saving entry:", error)
      alert("Erro ao salvar item. Tente novamente.")
    }
  }

  const handleDelete = async (entryId: string) => {
    if (confirm("Tem certeza que deseja excluir este item?")) {
      try {
        const { error } = await supabase.from("media_entries").delete().eq("id", entryId)

        if (error) throw error

        setEntries((prev) => prev.filter((entry) => entry.id !== entryId))
        if (onRefresh) onRefresh();
      } catch (error) {
        console.error("Error deleting entry:", error)
        alert("Erro ao excluir item. Tente novamente.")
      }
    }
  }

  const getRatingDisplay = (rating: string) => {
    switch (rating) {
      case "nao_avaliado":
        return { emoji: "⚪", label: "Não avaliado" }
      case "amei":
        return { emoji: "💚", label: "Amei" }
      case "gostei":
        return { emoji: "👍", label: "Gostei" }
      case "nao_gostei":
        return { emoji: "👎", label: "Não Gostei" }
      case "abandonei":
        return { emoji: "💀", label: "Abandonei" }
      case "favorito":
        return { emoji: "⭐", label: "Favorito" }
      default:
        return { emoji: "⚪", label: "Não avaliado" }
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Carregando sua coleção...</p>
      </div>
    )
  }

  if (!databaseReady) {
    return <DatabaseSetupGuide />
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Pesquisar sua coleção..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os Tipos</SelectItem>
            <SelectItem value="anime">Anime</SelectItem>
            <SelectItem value="manga">Mangá</SelectItem>
            <SelectItem value="manhwa">Manhwa</SelectItem>
            <SelectItem value="manhua">Manhua</SelectItem>
            <SelectItem value="donghua">Donghua</SelectItem>
            <SelectItem value="webtoon">Webtoon</SelectItem>
            <SelectItem value="novel">Novel</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os Status</SelectItem>
            <SelectItem value="assistindo">Assistindo</SelectItem>
            <SelectItem value="lendo">Lendo</SelectItem>
            <SelectItem value="concluido">Concluído</SelectItem>
            <SelectItem value="pretendo_assistir">Pretendo Assistir</SelectItem>
            <SelectItem value="pretendo_ler">Pretendo Ler</SelectItem>
            <SelectItem value="pausado">Pausado</SelectItem>
            <SelectItem value="abandonado">Abandonado</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterRating} onValueChange={setFilterRating}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Avaliação" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as Avaliações</SelectItem>
            <SelectItem value="nao_avaliado">⚪ Não avaliado</SelectItem>
            <SelectItem value="amei">💚 Amei</SelectItem>
            <SelectItem value="gostei">👍 Gostei</SelectItem>
            <SelectItem value="nao_gostei">👎 Não Gostei</SelectItem>
            <SelectItem value="abandonei">💀 Abandonei</SelectItem>
            <SelectItem value="favorito">⭐ Favorito</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredEntries.map((entry) => {
          const ratingDisplay = getRatingDisplay(entry.rating || "nao_avaliado")
          return (
            <Card key={entry.id} className="overflow-hidden hover:shadow-lg transition-shadow group">
              <div className="aspect-[3/4] relative overflow-hidden">
                <img
                  src={entry.image_url || "/placeholder.svg"}
                  alt={entry.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2 opacity-100 flex gap-1">
                  <Button size="sm" variant="secondary" onClick={() => handleEdit(entry)} className="h-8 w-8 p-0">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(entry.id)}
                    className="h-8 w-8 p-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg leading-tight line-clamp-2">{entry.title}</CardTitle>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-lg">{ratingDisplay.emoji}</span>
                    <span className="text-sm font-medium">{ratingDisplay.label}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                <div className="flex gap-2">
                  <Badge className={getTypeColor(entry.type)} variant="secondary">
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
                  <Badge className={getStatusColor(entry.status)} variant="secondary">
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
                <div className="text-sm text-muted-foreground">
                  Progresso: {entry.progress}
                  {entry.total_episodes ? `/${entry.total_episodes}` : ""}
                </div>
                <div className="flex flex-wrap gap-1">
                  {entry.genres?.slice(0, 3).map((g) => (
                    <Badge key={g} variant="outline" className="text-xs">
                      {g}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredEntries.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Nenhum item encontrado com os critérios selecionados.</p>
        </div>
      )}

      <EntryFormModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        entry={editingEntry}
        onSave={handleSave}
      />
    </div>
  )
}
