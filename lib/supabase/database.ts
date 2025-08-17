import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

export async function initializeDatabase() {
  try {
    console.log("[v0] Checking if media_entries table exists...")

    const { data, error } = await supabase.from("media_entries").select("id").limit(1)

    if (error) {
      console.log("[v0] Table doesn't exist. Database not ready.")
      return { success: false, tableExists: false, message: "Tabela não existe. Execute o script SQL primeiro." }
    }

    console.log("[v0] Table exists, checking for sample data...")

    if (!data || data.length === 0) {
      console.log("[v0] Adding sample data...")
      const sampleData = [
        {
          title: "Attack on Titan",
          type: "anime",
          status: "concluido",
          rating: "amei",
          progress: 87,
          total_episodes: 87,
          genres: ["Ação", "Drama", "Fantasia"],
          synopsis: "A humanidade luta pela sobrevivência contra titãs gigantes.",
          image_url: "/anime-poster.png",
        },
        {
          title: "Solo Leveling",
          type: "manhwa",
          status: "lendo",
          rating: "gostei",
          progress: 150,
          total_episodes: 200,
          genres: ["Ação", "Fantasia", "Sobrenatural"],
          synopsis: "Um caçador fraco se torna o mais forte.",
          image_url: "/solo-leveling-inspired-cover.png",
        },
        {
          title: "One Piece",
          type: "manga",
          status: "lendo",
          rating: "favorito",
          progress: 1000,
          total_episodes: 1100,
          genres: ["Aventura", "Comédia", "Ação"],
          synopsis: "A jornada de Luffy para se tornar o Rei dos Piratas.",
          image_url: "/one-piece-manga-cover.png",
        },
      ]

      const { error: insertError } = await supabase.from("media_entries").insert(sampleData)

      if (insertError) {
        console.error("[v0] Error inserting sample data:", insertError)
        return { success: false, tableExists: true, message: "Erro ao inserir dados de exemplo." }
      }

      console.log("[v0] Sample data added successfully!")
    }

    console.log("[v0] Database initialization completed successfully!")
    return { success: true, tableExists: true, message: "Banco de dados inicializado com sucesso!" }
  } catch (error) {
    console.error("[v0] Database initialization error:", error)
    return { success: false, tableExists: false, message: "Erro na inicialização do banco de dados." }
  }
}

export const localStorageKey = "anime-manga-entries"

export function getLocalStorageEntries() {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(localStorageKey)
  return stored ? JSON.parse(stored) : []
}

export function saveToLocalStorage(entries: any[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(localStorageKey, JSON.stringify(entries))
}

export { supabase }
