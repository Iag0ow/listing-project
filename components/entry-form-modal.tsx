"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { X, Plus } from "lucide-react"
import type { MediaEntry } from "@/lib/supabase/client"
import { supabase } from "@/lib/supabase/client"

interface EntryFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  entry?: MediaEntry
  onSave: (entry: MediaEntry) => void
}

export function EntryFormModal({ open, onOpenChange, entry, onSave }: EntryFormModalProps) {
  const [formData, setFormData] = useState<Partial<MediaEntry>>({
    title: "",
    type: "anime",
    status: "pretendo_assistir",
    rating: "nao_avaliado",
    progress: 0,
    total_episodes: undefined,
    genres: [],
    image_url: "",
    synopsis: "",
  })
  const [newGenre, setNewGenre] = useState("")

  useEffect(() => {
    if (entry) {
      setFormData(entry)
    } else {
      setFormData({
        title: "",
        type: "anime",
        status: "pretendo_assistir",
        rating: "nao_avaliado",
        progress: 0,
        total_episodes: undefined,
        genres: [],
        image_url: "",
        synopsis: "",
      })
    }
  }, [entry, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title) return

    // Buscar user_id do usuário logado
    const { data: userData } = await supabase.auth.getUser()
    const user_id = userData?.user?.id || ""

    const newEntry: MediaEntry = {
      id: entry?.id || crypto.randomUUID(),
      title: formData.title!,
      type: formData.type as MediaEntry["type"],
      status: formData.status as MediaEntry["status"],
      rating: formData.rating || "nao_avaliado",
      progress: formData.progress || 0,
      total_episodes: formData.total_episodes,
      genres: formData.genres || [],
      image_url: formData.image_url,
      synopsis: formData.synopsis,
      created_at: entry?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
      user_id,
    }

    onSave(newEntry)
    onOpenChange(false)
  }

  const addGenre = () => {
    if (newGenre.trim() && !formData.genres?.includes(newGenre.trim())) {
      setFormData((prev) => ({
        ...prev,
        genres: [...(prev.genres || []), newGenre.trim()],
      }))
      setNewGenre("")
    }
  }

  const removeGenre = (genreToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      genres: prev.genres?.filter((g) => g !== genreToRemove) || [],
    }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{entry ? "Editar Item" : "Adicionar Novo Item"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Título *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Digite o título..."
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Tipo</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, type: value as MediaEntry["type"] }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="anime">Anime</SelectItem>
                  <SelectItem value="manga">Mangá</SelectItem>
                  <SelectItem value="manhwa">Manhwa</SelectItem>
                  <SelectItem value="manhua">Manhua</SelectItem>
                  <SelectItem value="donghua">Donghua</SelectItem>
                  <SelectItem value="webtoon">Webtoon</SelectItem>
                  <SelectItem value="novel">Novel</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, status: value as MediaEntry["status"] }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="assistindo">Assistindo</SelectItem>
                  <SelectItem value="lendo">Lendo</SelectItem>
                  <SelectItem value="concluido">Concluído</SelectItem>
                  <SelectItem value="pretendo_assistir">Pretendo Assistir</SelectItem>
                  <SelectItem value="pretendo_ler">Pretendo Ler</SelectItem>
                  <SelectItem value="pausado">Pausado</SelectItem>
                  <SelectItem value="abandonado">Abandonado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="rating">Avaliação</Label>
              <Select
                value={formData.rating as MediaEntry["rating"]}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, rating: value as MediaEntry["rating"] }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="nao_avaliado">⚪ Não avaliado</SelectItem>
                  <SelectItem value="amei">💚 Amei</SelectItem>
                  <SelectItem value="gostei">👍 Gostei</SelectItem>
                  <SelectItem value="nao_gostei">👎 Não Gostei</SelectItem>
                  <SelectItem value="abandonei">💀 Abandonei</SelectItem>
                  <SelectItem value="favorito">⭐ Favorito</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="progress">Progresso</Label>
              <Input
                id="progress"
                type="number"
                value={formData.progress}
                onChange={(e) => setFormData((prev) => ({ ...prev, progress: Number.parseInt(e.target.value) || 0 }))}
                placeholder="0"
                min="0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="totalEpisodes">Total de Episódios/Capítulos</Label>
              <Input
                id="totalEpisodes"
                type="number"
                value={formData.total_episodes || ""}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, total_episodes: Number.parseInt(e.target.value) || undefined }))
                }
                placeholder="Deixe vazio se em andamento"
                min="1"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="imageUrl">URL da Imagem de Capa</Label>
            <Input
              id="imageUrl"
              value={formData.image_url}
              onChange={(e) => setFormData((prev) => ({ ...prev, image_url: e.target.value }))}
              placeholder="https://exemplo.com/imagem.jpg"
            />
          </div>

          <div className="space-y-2">
            <Label>Gêneros</Label>
            <div className="flex gap-2 mb-2">
              <Input
                value={newGenre}
                onChange={(e) => setNewGenre(e.target.value)}
                placeholder="Adicionar gênero..."
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addGenre())}
              />
              <Button type="button" onClick={addGenre} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.genres?.map((genre) => (
                <Badge key={genre} variant="secondary" className="gap-1">
                  {genre}
                  <button
                    type="button"
                    onClick={() => removeGenre(genre)}
                    className="hover:bg-destructive/20 rounded-full p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="synopsis">Sinopse</Label>
            <Textarea
              id="synopsis"
              value={formData.synopsis}
              onChange={(e) => setFormData((prev) => ({ ...prev, synopsis: e.target.value }))}
              placeholder="Descrição ou sinopse do anime/manga/manhwa..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">{entry ? "Atualizar Item" : "Adicionar Item"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
