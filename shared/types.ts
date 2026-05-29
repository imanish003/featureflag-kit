export interface Flag {
  key: string;
  enabled: boolean;
  createdAt: string;
  deletedAt: string | null;
}

export interface FlagCreate {
  key: string;
  enabled: boolean;
}
