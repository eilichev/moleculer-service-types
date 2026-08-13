/**
 * Service Builder Utility - Working with TypeScript 4.9
 *
 * The key is to NOT constrain the action types too strictly,
 * allowing TypeScript to infer the exact types from usage.
 */

import { Context, ServiceSchema, ServiceActionsSchema } from 'moleculer';

// Re-export for convenience
export { Context };

/**
 * Creates a Moleculer service and preserves action types for extraction.
 *
 * @param name - Service name
 * @param actions - Object with action handlers
 * @param settings - Optional service settings
 *
 * @example
 * export const StudioService = createService('studio', {
 *   getById: async (ctx: Context<{ id: string }>): Promise<Result> => {
 *     return controller.getById(ctx.params);
 *   },
 *   create: {
 *     validator: MyValidator,
 *     handler: async (ctx: Context<CreateParams>): Promise<Result> => {
 *       return controller.create(ctx.params);
 *     },
 *   },
 * });
 */
export function createService<T extends Record<string, any>>(
  name: string,
  actions: T,
  settings?: Record<string, unknown>
): {
  name: string;
  actions: T;
  settings: Record<string, unknown> | undefined;
  schema: ServiceSchema;
} {
  const moleculerActions: ServiceActionsSchema = {};

  for (const [actionName, action] of Object.entries(actions)) {
    if (typeof action === 'function') {
      moleculerActions[actionName] = action;
    } else if (action && typeof action === 'object' && 'handler' in action) {
      const actionObj: Record<string, any> = { handler: action.handler };
      if (action.validator) {
        actionObj.validator = action.validator;
      }
      moleculerActions[actionName] = actionObj;
    }
  }

  return {
    name,
    actions,
    settings,
    schema: {
      name,
      settings,
      actions: moleculerActions,
    },
  };
}

/**
 * Extracts callable method signatures from a service.
 *
 * Transforms:
 *   { getById: (ctx: Context<{id: string}>) => Promise<Result> }
 * Into:
 *   { getById: (params: {id: string}) => Promise<Result> }
 */
export type InferMethods<T extends { actions: Record<string, any> }> = {
  [K in keyof T['actions']]: T['actions'][K] extends {
    handler: (ctx: Context<infer P>) => infer R;
  }
    ? (params: P) => R
    : T['actions'][K] extends (ctx: Context<infer P>) => infer R
      ? (params: P) => R
      : never;
};
