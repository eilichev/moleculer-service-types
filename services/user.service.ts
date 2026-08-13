/**
 * User Service - Single Source of Truth
 */

import { createService, Context } from '../utils/service-builder';
import { ServiceResponseType, UserType, UserId } from '../types/common';

// Simulated controller
const UserController = {
  getById: async (params: UserId): Promise<ServiceResponseType<UserType>> => {
    return { response: null, error: null };
  },
  getByEmail: async (params: { email: string }): Promise<ServiceResponseType<UserType>> => {
    return { response: null, error: null };
  },
  update: async (params: UserType): Promise<ServiceResponseType<UserType>> => {
    return { response: null, error: null };
  },
};

/**
 * User Service
 */
export const UserService = createService('users', {
  getById: async (ctx: Context<UserId>): Promise<ServiceResponseType<UserType>> => {
    return UserController.getById(ctx.params);
  },

  getByEmail: async (ctx: Context<{ email: string }>): Promise<ServiceResponseType<UserType>> => {
    return UserController.getByEmail(ctx.params);
  },

  update: async (ctx: Context<UserType>): Promise<ServiceResponseType<UserType>> => {
    return UserController.update(ctx.params);
  },
});
