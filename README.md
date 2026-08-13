# Proof of Concept: Single Source of Truth for Moleculer Services

## Problem

The current architecture requires maintaining types in two places:
1. **Service definitions** (`src/services/*.service.ts`) - Moleculer action handlers
2. **Type definitions** (`@criya/system-types`) - TypeScript interfaces

This violates DRY (Don't Repeat Yourself) and creates sync issues.

## Solution

Use TypeScript's type inference to **automatically extract types from service definitions**.

```
┌─────────────────────────────────────────────────────────────────┐
│                    BEFORE (Current)                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  services/studio.service.ts    @criya/system-types/index.ts     │
│  ┌─────────────────────┐       ┌─────────────────────────┐      │
│  │ actions: {          │       │ type StudioService = {  │      │
│  │   getStudioByUUID   │  ──►  │   getStudioByUUID: ...  │      │
│  │ }                   │  COPY │ }                       │      │
│  └─────────────────────┘       └─────────────────────────┘      │
│         ▲                              ▲                         │
│         │                              │                         │
│         └──── MUST STAY IN SYNC ───────┘                        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    AFTER (This POC)                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  services/studio.service.ts         services/index.ts           │
│  ┌─────────────────────────┐       ┌─────────────────────┐      │
│  │ export const Studio =   │       │ type ServiceTypes = │      │
│  │   defineService({       │  ──►  │   ExtractTypes<     │      │
│  │     actions: { ... }    │ AUTO  │     typeof services │      │
│  │   })                    │       │   >                 │      │
│  └─────────────────────────┘       └─────────────────────┘      │
│         │                                   │                    │
│         └───── SINGLE SOURCE ───────────────┘                   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Project Structure

```
proof-of-concept/
├── README.md                    # This file
├── utils/
│   ├── service-builder.ts       # defineService() and type extractors
│   └── broker-wrapper.ts        # Improved BrokerWrapper
├── types/
│   └── common.ts                # Shared types (ServiceResponseType, etc.)
├── services/
│   ├── index.ts                 # Service registry + auto-generated ServiceTypes
│   ├── studio.service.ts        # Example service
│   ├── product.service.ts       # Example service
│   └── user.service.ts          # Example service
└── examples/
    └── usage.ts                 # Usage examples
```

## How It Works

### 1. Define Service with `defineService()`

```typescript
// services/studio.service.ts
import { defineService } from '../utils/service-builder';

export const StudioService = defineService({
  name: 'studio',
  actions: {
    getStudioByUUID: {
      validator: StudioIdValidator,
      handler: async (ctx: Context<StudioId>): Promise<ServiceResponseType<StudioType>> => {
        return StudioController.getStudioByUUID(ctx.params);
      },
    },
    // ... more actions
  },
});
```

### 2. Register Services and Extract Types

```typescript
// services/index.ts
import { ExtractServiceMethods } from '../utils/service-builder';
import { StudioService } from './studio.service';
import { ProductService } from './product.service';

export const services = {
  studio: StudioService,
  product: ProductService,
} as const;

// Types are AUTOMATICALLY extracted!
export type ServiceTypes = {
  [K in keyof typeof services]: ExtractServiceMethods<(typeof services)[K]>;
};
```

### 3. Use with BrokerWrapper

```typescript
import { BrokerWrapper } from '../utils/broker-wrapper';
import { ServiceTypes } from '../services';

const broker = new BrokerWrapper<ServiceTypes>(options);

// Full type safety and autocomplete!
const result = await broker.service.studio.getStudioByUUID({
  studio_id: '123',  // TypeScript knows this is required
});

// result.response is typed as StudioType | null
console.log(result.response?.name);
```

## Key Benefits

| Aspect | Before | After |
|--------|--------|-------|
| **Source of Truth** | Two files to maintain | Single service definition |
| **Type Safety** | Manual sync required | Automatic extraction |
| **Adding Actions** | Edit 2+ files | Edit 1 file |
| **Refactoring** | Error-prone | TypeScript catches all |
| **IDE Support** | Depends on sync | Always accurate |

## Type Extraction Magic

The `ExtractServiceMethods` type uses TypeScript's conditional types to extract parameter and return types from action handlers:

```typescript
type ExtractServiceMethods<T extends ServiceDefinition> = {
  [K in keyof T['actions']]: T['actions'][K] extends ActionDefinition<infer P, infer R>
    ? (params: P) => R
    : T['actions'][K] extends SimpleAction<infer P, infer R>
    ? (params: P) => R
    : never;
};
```

This transforms:
```typescript
// From this (service definition):
{
  getStudioByUUID: {
    handler: async (ctx: Context<StudioId>): Promise<ServiceResponseType<StudioType>> => { ... }
  }
}

// To this (callable interface):
{
  getStudioByUUID: (params: StudioId) => Promise<ServiceResponseType<StudioType>>
}
```

## Migration Guide

### Step 1: Add `defineService()` wrapper to existing services

```typescript
// Before:
const StudioService: ServiceSchema = {
  name: 'studio',
  actions: { ... }
};

// After:
export const StudioService = defineService({
  name: 'studio',
  actions: { ... }
});
```

### Step 2: Create service registry

```typescript
// services/index.ts
export const services = {
  studio: StudioService,
  // ... all services
} as const;

export type ServiceTypes = {
  [K in keyof typeof services]: ExtractServiceMethods<(typeof services)[K]>;
};
```

### Step 3: Update BrokerWrapper import

```typescript
// Use new ServiceTypes from services/index.ts
import { ServiceTypes } from './services';
const broker = new BrokerWrapper<ServiceTypes>(options);
```

### Step 4: Remove duplicate types from @criya/system-types

Once all services are migrated, the manually maintained `ServiceTypes` in `@criya/system-types` can be removed.

## Improved BrokerWrapper Features

The new `BrokerWrapper` includes improvements:

1. **CallingOptions support**: Timeout, retries, etc.
   ```typescript
   broker.service.studio.method(params, { timeout: 5000, retries: 2 });
   ```

2. **Error context**: Errors include action name
   ```typescript
   // Error: [studio.getStudioByUUID] Connection timeout
   ```

3. **Symbol handling**: No errors from JS internals

4. **Promise safety**: Won't be confused with Promise objects

## Files to Review

1. `utils/service-builder.ts` - Core type extraction logic
2. `utils/broker-wrapper.ts` - Improved broker wrapper
3. `services/index.ts` - Service registry pattern
4. `examples/usage.ts` - Usage examples with type safety demos
