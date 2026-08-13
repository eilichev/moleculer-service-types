/**
 * Common types used across services
 * These would normally come from your existing type definitions
 */

/**
 * Standard service response wrapper
 */
export type ServiceResponseType<T> = {
  response: T | null;
  error: CustomErrorType | null;
};

/**
 * Custom error type
 */
export type CustomErrorType = {
  name: string;
  code: number;
  message: string;
  details?: Record<string, unknown>;
};

/**
 * Common ID types
 */
export type StudioId = {
  studio_id: string;
};

export type UserId = {
  user_id: string;
};

export type Id = {
  id: string;
};

export type ProductId = {
  product_id: string;
};

/**
 * Pagination
 */
export type PaginationType = {
  limit?: number;
  offset?: number;
};

/**
 * Example domain types
 */
export type StudioType = {
  id: string;
  user_id: string;
  name: string;
  criya_url: string;
  published: boolean;
  created_at: string;
  updated_at: string;
  settings?: StudioSettings;
};

export type StudioSettings = {
  theme?: string;
  logo_url?: string;
  custom_domain?: string;
};

export type CreateStudioRequest = {
  user_id: string;
  name: string;
  criya_url?: string;
};

export type UserType = {
  id: string;
  email: string;
  name: string;
  created_at: string;
};

export type ProductType = {
  id: string;
  studio_id: string;
  title: string;
  description: string;
  price: number;
  published: boolean;
};

export type CreateProductRequest = {
  studio_id: string;
  title: string;
  description?: string;
  price: number;
};

export type AppointmentType = {
  id: string;
  studio_id: string;
  product_id: string;
  client_email: string;
  scheduled_at: string;
  status: 'pending' | 'confirmed' | 'cancelled';
};
