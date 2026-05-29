export interface Flag {
  key: string;
  enabled: boolean;
  created_at: string;
  deleted_at: string | null;
}

export interface FlagCreate {
  key: string;
  enabled: boolean;
}
