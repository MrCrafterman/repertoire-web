export interface SongQueryDTO {
	name?: string
	tags?: string[]
	allTags?: boolean
	showDeleted?: boolean
	limit?: number
	offset?: number
}
