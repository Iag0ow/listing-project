"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { EntryFormModal } from "./entry-form-modal"
import type { MediaEntry } from "@/lib/supabase/client"
import { supabase } from "@/lib/supabase/database"

interface AddEntryButtonProps {
  onItemAdded?: () => void
}

export function AddEntryButton({ onItemAdded }: AddEntryButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleSave = async (entry: MediaEntry) => {
    try {
            // Buscar user_id do usuário logado
      const { data: userData } = await supabase.auth.getUser()
      const user_id = userData?.user?.id
      if (!user_id) {
        alert("Usuário não autenticado.")
        return
      }

      const { data, error } = await supabase
        .from("media_entries")
        .insert({
          title: entry.title,
          type: entry.type,
          status: entry.status,
          rating: entry.rating,
          progress: entry.progress,
          total_episodes: entry.total_episodes,
          genres: entry.genres,
          synopsis: entry.synopsis,
          image_url: entry.image_url,
          user_id: user_id, // Get the current user's ID
        })
        .select()
        .single()

      if (error) throw error

      console.log("[v0] Item added successfully:", data)

      if (onItemAdded) {
        onItemAdded()
      }
    } catch (error) {
      console.error("[v0] Error adding item:", error)
      alert("Erro ao adicionar item. Tente novamente.")
    }
  }

  return (
    <>
      <Button onClick={() => setIsModalOpen(true)} className="gap-2">
        <Plus className="h-4 w-4" />
        Adicionar Item
      </Button>
      <EntryFormModal open={isModalOpen} onOpenChange={setIsModalOpen} onSave={handleSave} />
    </>
  )
}
