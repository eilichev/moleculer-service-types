/**
 * Product Service - Single Source of Truth
 */

import { createService, Context } from '../utils/service-builder';
import { ServiceResponseType, ProductType, StudioId, ProductId, CreateProductRequest, PaginationType } from '../types/common';

// Simulated controller
const ProductController = {
  getById: async (params: ProductId): Promise<ServiceResponseType<ProductType>> => {
    return { response: null, error: null };
  },
  getByStudioId: async (params: StudioId & PaginationType): Promise<ServiceResponseType<ProductType[]>> => {
    return { response: null, error: null };
  },
  create: async (params: CreateProductRequest): Promise<ServiceResponseType<ProductType>> => {
    return { response: null, error: null };
  },
  update: async (params: ProductType): Promise<ServiceResponseType<ProductType>> => {
    return { response: null, error: null };
  },
  delete: async (params: ProductId): Promise<ServiceResponseType<null>> => {
    return { response: null, error: null };
  },
};

/**
 * Product Service
 */
export const ProductService = createService('product', {
  getById: async (ctx: Context<ProductId>): Promise<ServiceResponseType<ProductType>> => {
    return ProductController.getById(ctx.params);
  },

  getByStudioId: async (ctx: Context<StudioId & PaginationType>): Promise<ServiceResponseType<ProductType[]>> => {
    return ProductController.getByStudioId(ctx.params);
  },

  create: async (ctx: Context<CreateProductRequest>): Promise<ServiceResponseType<ProductType>> => {
    return ProductController.create(ctx.params);
  },

  update: async (ctx: Context<ProductType>): Promise<ServiceResponseType<ProductType>> => {
    return ProductController.update(ctx.params);
  },

  delete: async (ctx: Context<ProductId>): Promise<ServiceResponseType<null>> => {
    return ProductController.delete(ctx.params);
  },
});
