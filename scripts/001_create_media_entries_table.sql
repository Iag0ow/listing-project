-- Create media_entries table for storing anime, manga, and manhwa entries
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

-- Create an index on type for faster filtering
CREATE INDEX IF NOT EXISTS idx_media_entries_type ON media_entries(type);

-- Create an index on status for faster filtering
CREATE INDEX IF NOT EXISTS idx_media_entries_status ON media_entries(status);

-- Create an index on rating for faster filtering
CREATE INDEX IF NOT EXISTS idx_media_entries_rating ON media_entries(rating);

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create a trigger to automatically update the updated_at column
CREATE TRIGGER update_media_entries_updated_at 
    BEFORE UPDATE ON media_entries 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
