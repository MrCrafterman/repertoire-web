import { APIResponse, ResponseSuccessData } from "../models/response"

export function normalizeKey (q: string) {
    return (q ?? '').trim().toLocaleLowerCase()
}

export function isSuccessResponse<T>(r: APIResponse<T>): r is { status: number; data: ResponseSuccessData<T> } {
    return (r as any)?.data?.result !== undefined
}
