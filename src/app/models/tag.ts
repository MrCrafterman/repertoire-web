export interface TagResponseDTO {
  id: string
  icon: string
  description: string
  created_at: Date
}

export interface TagListResponseDTO {
	count: number
	list: TagResponseDTO[]
}