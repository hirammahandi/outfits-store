export type BaseApiResponse<TData> = {
  data: TData;
  message: string;
  errors: string[];
};

export type AdditionalBaseResponse<T> = T & {
  statusCode: number;
  success: boolean;
};

export type ApiResponse<TData> = AdditionalBaseResponse<BaseApiResponse<TData>>;

export const createApiSuccess = <TData,>(data: TData, statusCode = 200): ApiResponse<TData> => ({
  data,
  message: "OK",
  errors: [],
  statusCode,
  success: true,
});

export const createApiError = (errors: string[], statusCode = 400, message = "Bad request"): ApiResponse<null> => ({
  data: null,
  message,
  errors,
  statusCode,
  success: false,
});
