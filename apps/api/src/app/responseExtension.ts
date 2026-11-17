import { ApiErrorResponse, ApiSuccessResponse } from "@repo/contracts/apiContracts/apiResponse/apiResponseTemplete";
import express from "express";


express.response.success = function <T>(
    data: ApiSuccessResponse<T>,
) {
    return this.json(data);
};

express.response.error = function <E>(
    error: ApiErrorResponse<E>,
) {
    return this.json(error);
};