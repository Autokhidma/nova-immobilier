export type BienType = 'appartement' | 'villa' | 'maison' | 'terrain' | 'local' | 'bureau';
export type BienDeal = 'vente' | 'location_longue' | 'location_vacances';
export type BienStatus = 'brouillon' | 'publie' | 'reserve' | 'vendu' | 'archive';
export type ResaStatus = 'nouvelle' | 'contactee' | 'confirmee' | 'annulee' | 'terminee';
export type ModStatus = 'en_attente' | 'approuve' | 'rejete' | 'spam';

export type Bien = {
  id: string;
  slug: string;
  titre: string;
  quartier: string;
  ville: string;
  type: BienType;
  deal: BienDeal;
  status: BienStatus;
  prix: number | null;
  prix_unite: string | null;
  surface_m2: number | null;
  pieces: number | null;
  chambres: number | null;
  sdb: number | null;
  etage: number | null;
  description: string | null;
  equipements: string[];
  cover_path: string | null;
  position: number;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type BienMedia = {
  id: string;
  bien_id: string;
  kind: 'image' | 'video';
  storage_path: string;
  width: number | null;
  height: number | null;
  alt: string | null;
  position: number;
};

export type Reel = {
  id: string;
  platform: 'tiktok' | 'instagram' | 'upload';
  source_url: string | null;
  external_id: string | null;
  titre: string | null;
  author_name: string | null;
  cover_path: string | null;
  video_path: string | null;
  embed_html: string | null;
  duration_s: number | null;
  bien_id: string | null;
  is_published: boolean;
  position: number;
  play_count: number;
  last_checked_at: string | null;
  is_broken: boolean;
  created_at: string;
};

export type Reservation = {
  id: string;
  bien_id: string | null;
  nom: string;
  telephone: string;
  email: string | null;
  date_debut: string | null;
  date_fin: string | null;
  personnes: number | null;
  message: string | null;
  status: ResaStatus;
  note_interne: string | null;
  source: string | null;
  created_at: string;
};

export type Avis = {
  id: string;
  bien_id: string | null;
  auteur: string;
  note: number;
  contenu: string;
  status: ModStatus;
  created_at: string;
};

export type Question = {
  id: string;
  bien_id: string | null;
  auteur: string;
  email: string | null;
  contenu: string;
  reponse: string | null;
  repondu_at: string | null;
  status: ModStatus;
  created_at: string;
};

export type Settings = {
  id: boolean;
  telephone: string;
  telephone2: string;
  whatsapp: string;
  email: string;
  adresse: string;
  horaires: string;
  instagram: string;
  tiktok: string;
  ouedkniss: string;
  stat_biens: string;
  stat_instagram: string;
  stat_tiktok: string;
  stat_likes: string;
};

export type Integrations = {
  id: boolean;
  instagram_token_expires_at: string | null;
  instagram_connected: boolean;
  twofa_enabled: boolean;
};

export type Overview = {
  vues: { value: number; prev: number };
  uniques: { value: number; prev: number };
  reservations: { value: number; prev: number };
  avis: { value: number; prev: number; period: number };
  sparkline: { d: string; n: number }[];
  sparkline_total: number;
  queue: {
    reservations_nouvelles: number;
    avis_en_attente: number;
    questions_en_attente: number;
    biens_brouillon: number;
    reels_casses: number;
  };
  top_biens: { id: string; titre: string; quartier: string; cover_path: string | null; vues: number }[];
  biens_total: number;
  reels_total: number;
};

export type Visiteurs = {
  mode: string;
  series: { t: string; n: number }[];
  uniques: number;
  top_pages: { path: string; n: number }[];
  referrers: { name: string; n: number; pct: number }[];
  devices: Record<string, number>;
  conversions: Record<string, number>;
};
