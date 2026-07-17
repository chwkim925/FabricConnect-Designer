export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

export type ParameterType = 'string' | 'number' | 'boolean' | 'enum' | 'array' | 'object';

export interface Parameter {
  type: ParameterType;
  required?: boolean;
  default?: any;
  description?: string;
  enum?: string[];
  placeholder?: string;
}

export interface ApiEndpoint {
  method: HttpMethod;
  category: string;
  description: string;
  parameters?: Record<string, Parameter>;
  pathParams?: Record<string, Parameter>;
  requestBodySchema?: Record<string, Parameter>;
  responseExample?: any;
  headers?: Record<string, string>;
}

export interface ApiSchema {
  [endpoint: string]: ApiEndpoint;
}

export interface ApiRequest {
  endpoint: string;
  method: HttpMethod;
  url: string;
  parameters: Record<string, any>;
  headers: Record<string, string>;
  body?: any;
}

export interface ApiResponse {
  statusCode: number;
  statusText: string;
  headers: Record<string, string>;
  body: any;
  responseTime: number;
  timestamp: string;
}

export interface HistoryItem {
  id: string;
  timestamp: string;
  method: HttpMethod;
  endpoint: string;
  parameters: Record<string, any>;
  headers: Record<string, string>;
  requestBody?: any;
  statusCode?: number;
  responseTime?: number;
  notes?: string;
  starred?: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
  expiresAt?: number;
}

export interface User {
  username?: string;
  email?: string;
}
