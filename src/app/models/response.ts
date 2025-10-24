export type APIResponse<T> =
  | { status: number; data: ResponseSuccessData<T> }
  | { status: number; data: ResponseErrorData<T> };

export interface ResponseSuccessData<T> {
  message: string
  result: T
}

export interface ResponseErrorData<T> {
  error: string
  message: string
  detail: T
}
