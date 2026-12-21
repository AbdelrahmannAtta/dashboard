export interface ApiError {
  message: string;
  code?: string;
  statusCode?: number;
  fieldErrors?: Record<string, string>;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  meta?: {
    isSimulated?: boolean;
    timestamp?: string;
  };
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface UploadResponse {
  url: string;
  fileKey: string;
  uploadedAt: string;
  isSimulated?: boolean;
}
