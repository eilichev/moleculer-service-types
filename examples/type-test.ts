/**
 * Type Test File
 *
 * Open this in VS Code and hover over variables to see types.
 */

import { ServiceTypes } from '../services';
import { InferMethods } from '../utils/service-builder';
import { StudioService, ProductService, UserService } from '../services';

// Test 1: Verify InferMethods works on individual services
type StudioMethods = InferMethods<typeof StudioService>;
type ProductMethods = InferMethods<typeof ProductService>;
type UserMethods = InferMethods<typeof UserService>;

// Test 2: Verify ServiceTypes is properly typed
type StudioServiceType = ServiceTypes['studio'];
type ProductServiceType = ServiceTypes['product'];
type UsersServiceType = ServiceTypes['users'];

// Test 3: Create mock typed calls to verify parameter types
declare const studioService: ServiceTypes['studio'];

// Hover over these to see the types:
type GetStudioParams = Parameters<typeof studioService.getStudioByUUID>[0];
type CreateStudioParams = Parameters<typeof studioService.createStudio>[0];
type GetStudioReturn = ReturnType<typeof studioService.getStudioByUUID>;

// Test 4: Verify action signatures
declare const productService: ServiceTypes['product'];
type GetByIdParams = Parameters<typeof productService.getById>[0];
type GetByStudioIdParams = Parameters<typeof productService.getByStudioId>[0];

// Export for IDE
export {
  StudioMethods,
  ProductMethods,
  UserMethods,
  StudioServiceType,
  ProductServiceType,
  UsersServiceType,
  GetStudioParams,
  CreateStudioParams,
  GetStudioReturn,
  GetByIdParams,
  GetByStudioIdParams,
};
