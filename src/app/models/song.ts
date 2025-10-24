import { TagResponseDTO } from "./tag"

export interface Song {
  id: string
  name: string
  audio: string | null
  created_at: Date
  updated_at: Date
  deleted_at: Date | null
  tags: TagResponseDTO[]
}

export interface SongSearchResult {
  list: Song[];
  count: number;
}


