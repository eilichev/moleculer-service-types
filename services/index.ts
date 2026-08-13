/**
 * Service Registry
 *
 * This file exports all services and generates the ServiceTypes automatically.
 * This is the ONLY place you need to register new services!
 */

import { InferMethods } from '../utils/service-builder';

// Import all services
import { StudioService } from './studio.service';
import { ProductService } from './product.service';
import { UserService } from './user.service';

/**
 * Export all service definitions
 */
export const services = {
  studio: StudioService,
  product: ProductService,
  users: UserService,
} as const;

/**
 * ServiceTypes - AUTOMATICALLY GENERATED from service definitions!
 *
 * This replaces the manually maintained ServiceTypes in @criya/system-types.
 * Types are extracted from the actual service handlers - Single Source of Truth!
 *
 * Usage with BrokerWrapper:
 *   const broker = new BrokerWrapper<ServiceTypes>(options);
 *   broker.service.studio.getStudioByUUID({ studio_id: "123" });
 *                  ^-- fully typed!
 */
export type ServiceTypes = {
  [K in keyof typeof services]: InferMethods<(typeof services)[K]>;
};

/**
 * Re-export individual services for direct imports
 */
export { StudioService } from './studio.service';
export { ProductService } from './product.service';
export { UserService } from './user.service';

/**
 * Helper to get all Moleculer service schemas for broker.createService()
 */
export function getAllServiceSchemas() {
  return Object.values(services).map((s) => s.schema);
}
