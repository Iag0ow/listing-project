"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Copy, ExternalLink, RefreshCw } from "lucide-react"
import { Badge } from "@/components/ui/badge"

const SQL_SCRIPT = `-- Create media_entries table for storing anime, manga, and manhwa entries
CREATE TABLE IF NOT EXISTS media_entries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('anime', 'manga', 'manhwa')),
  status VARCHAR(30) NOT NULL CHECK (status IN ('assistindo', 'lendo', 'concluido', 'pausado', 'abandonado', 'pretendo_assistir', 'pretendo_ler')),
  rating VARCHAR(20) CHECK (rating IN ('nao_avaliado', 'amei', 'gostei', 'nao_gostei', 'abandonei', 'favorito')),
  progress INTEGER DEFAULT 0,
  total_episodes INTEGER,
  genres TEXT[], -- Array of genres
  synopsis TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_media_entries_type ON media_entries(type);
CREATE INDEX IF NOT EXISTS idx_media_entries_status ON media_entries(status);
CREATE INDEX IF NOT EXISTS idx_media_entries_rating ON media_entries(rating);

-- Create function and trigger for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_media_entries_updated_at 
    BEFORE UPDATE ON media_entries 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();`

export default function DatabaseSetupGuide() {
  const [copied, setCopied] = useState(false)

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(SQL_SCRIPT)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Falha ao copiar:", err)
    }
  }

  const refreshPage = () => {
    window.location.reload()
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card className="border-orange-200 bg-orange-50">
        <CardHeader>
          <div className="flex items-center gap-2">
            <CardTitle className="text-orange-800">🔧 Configuração do Banco de Dados</CardTitle>
            <Badge variant="secondary" className="bg-orange-100 text-orange-700">
              Configuração Necessária
            </Badge>
          </div>
          <CardDescription className="text-orange-700">
            Para usar este site, você precisa criar a tabela do banco de dados no Supabase.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-white p-4 rounded-lg border border-orange-200">
            <h3 className="font-semibold text-orange-800 mb-3">📋 Passos para Configurar:</h3>
            <ol className="list-decimal list-inside space-y-2 text-sm text-orange-700">
              <li>
                Acesse o painel do Supabase em <strong>supabase.com</strong>
              </li>
              <li>Vá para seu projeto</li>
              <li>
                Clique em <strong>"SQL Editor"</strong> no menu lateral
              </li>
              <li>Cole o script SQL abaixo</li>
              <li>
                Clique em <strong>"Run"</strong> para executar
              </li>
              <li>Recarregue esta página</li>
            </ol>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-orange-800">📄 Script SQL:</h3>
              <Button
                onClick={copyToClipboard}
                variant="outline"
                size="sm"
                className="text-orange-700 border-orange-300 hover:bg-orange-100 bg-transparent"
              >
                <Copy className="w-4 h-4 mr-2" />
                {copied ? "Copiado!" : "Copiar Script"}
              </Button>
            </div>

            <div className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm font-mono">
              <pre>{SQL_SCRIPT}</pre>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button onClick={refreshPage} className="bg-orange-600 hover:bg-orange-700 text-white">
              <RefreshCw className="w-4 h-4 mr-2" />
              Recarregar Página
            </Button>

            <Button
              variant="outline"
              className="text-orange-700 border-orange-300 hover:bg-orange-100 bg-transparent"
              onClick={() => window.open("https://supabase.com", "_blank")}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Abrir Supabase
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
