import { ApiErrorResponse, ApiSuccessResponse } from "@repo/contracts/apiContracts/apiResponse/apiResponseTemplete";

declare global {
  namespace Express {
    interface Request {
      requestId: string;
      user: AuthenticatedUserType;
    }
    // Adding a custom property to the Response interface for consistency in API responses
    interface Response {
      success<T>(data: ApiSuccessResponse<T>): this;
      error<E = unknown>(error: ApiErrorResponse<E>): this;
    }
  }
}

export { };
