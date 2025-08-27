import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type MediaEntry = {
  id: string
  title: string
  type:
    | "anime"
    | "manga"
    | "manhwa"
    | "manhua"
    | "donghua"
    | "webtoon"
    | "novel"
  status: "assistindo" | "lendo" | "concluido" | "pausado" | "abandonado" | "pretendo_assistir" | "pretendo_ler"
  rating?: "nao_avaliado" | "amei" | "gostei" | "nao_gostei" | "abandonei" | "favorito"
  progress: number
  total_episodes?: number
  genres: string[]
  synopsis?: string
  image_url?: string
  created_at: string
  updated_at: string
  user_id: string // ID do usuário que criou a entrada
}
