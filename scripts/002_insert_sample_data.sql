-- Insert sample data for testing
INSERT INTO media_entries (title, type, status, rating, progress, total_episodes, genres, synopsis, image_url) VALUES
(
  'Attack on Titan',
  'anime',
  'concluido',
  'amei',
  87,
  87,
  ARRAY['Ação', 'Drama', 'Fantasia'],
  'Humanidade luta contra titãs gigantes em um mundo pós-apocalíptico.',
  '/anime-poster.png'
),
(
  'Solo Leveling',
  'manhwa',
  'lendo',
  'favorito',
  150,
  200,
  ARRAY['Ação', 'Fantasia', 'Sobrenatural'],
  'Sung Jin-Woo se torna o caçador mais forte do mundo.',
  '/solo-leveling-inspired-cover.png'
),
(
  'One Piece',
  'manga',
  'lendo',
  'gostei',
  1100,
  NULL,
  ARRAY['Aventura', 'Comédia', 'Ação'],
  'Monkey D. Luffy busca se tornar o Rei dos Piratas.',
  '/one-piece-manga-cover.png'
);
