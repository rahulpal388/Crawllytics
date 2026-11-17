import { ApiErrorCode } from "../error/errorTemplets.types.js";

/*
 *   ApiResponseTemplete : this templete will be use to send a consistant response
 */
export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export type ErrorResponseDataType<E = unknown> = {
  code: ApiErrorCode;
  message: string;
  details?: E;
  requestId: string;
};

export interface ApiErrorResponse<E = unknown> {
  success: false;
  error: ErrorResponseDataType<E>;
}
