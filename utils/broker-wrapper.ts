/**
 * Improved BrokerWrapper with type-safe service calls
 *
 * Features:
 * - Type-safe service method calls via Proxy
 * - Support for Moleculer CallingOptions (timeout, retries, etc.)
 * - Error context with service/action name
 * - Proper TypeScript types
 * - Symbol property handling
 */

import { ServiceBroker, BrokerOptions, CallingOptions } from 'moleculer';

/**
 * BrokerWrapper extends Moleculer's ServiceBroker with type-safe service calls.
 *
 * @example
 * const broker = new BrokerWrapper<ServiceTypes>(options);
 *
 * // Type-safe calls with autocomplete:
 * const studio = await broker.service.studio.getStudioByUUID({ studio_id: "123" });
 *
 * // With call options:
 * const studio = await broker.service.studio.getStudioByUUID(
 *   { studio_id: "123" },
 *   { timeout: 5000, retries: 2 }
 * );
 */
export class BrokerWrapper<T> extends ServiceBroker {
  /**
   * Type-safe service accessor
   * Usage: broker.service.serviceName.actionName(params, options?)
   */
  service: T;

  constructor(options: BrokerOptions) {
    super(options);
    this.service = this.createServiceProxy() as T;
  }

  /**
   * Creates a nested Proxy structure for type-safe service calls.
   *
   * How it works:
   * 1. broker.service returns root proxy
   * 2. .studio returns proxy with chain ['studio']
   * 3. .getStudioByUUID returns proxy with chain ['studio', 'getStudioByUUID']
   * 4. (params) triggers apply trap → broker.call('studio.getStudioByUUID', params)
   */
  private createServiceProxy(): unknown {
    const broker = this;

    const createChainProxy = (chain: string[]): unknown => {
      // The callable function that will be invoked when proxy is called as function
      const callable = (params?: unknown, opts?: CallingOptions): Promise<unknown> => {
        const actionName = chain.join('.');

        return broker.call(actionName, params, opts).catch((err: Error) => {
          // Enhance error with context
          const enhancedError: Error & { originalError?: Error; action?: string; params?: unknown } = new Error(
            `[${actionName}] ${err.message}`,
          );
          enhancedError.name = err.name;
          enhancedError.stack = err.stack;
          enhancedError.originalError = err;
          enhancedError.action = actionName;
          enhancedError.params = params;
          throw enhancedError;
        });
      };

      return new Proxy(callable, {
        /**
         * Handle property access: broker.service.studio.method
         */
        get(_target: unknown, prop: string | symbol): unknown {
          // Ignore Symbol properties (used by JS internals)
          if (typeof prop === 'symbol') {
            return undefined;
          }

          // Prevent treating proxy as Promise (avoids issues with async/await)
          if (prop === 'then' || prop === 'catch' || prop === 'finally') {
            return undefined;
          }

          // Create new proxy with extended chain (immutable)
          return createChainProxy([...chain, prop]);
        },

        /**
         * Handle function call: broker.service.studio.method(params)
         */
        apply(_target: unknown, _thisArg: unknown, argArray: unknown[]): Promise<unknown> {
          return callable(argArray[0], argArray[1] as CallingOptions);
        },
      });
    };

    return createChainProxy([]);
  }
}

/**
 * Type helper for extracting service method signatures
 * This makes the proxy calls fully type-safe
 */
export type TypedServiceProxy<T> = {
  [K in keyof T]: T[K] extends (params: infer P) => infer R ? (params: P, opts?: CallingOptions) => R : T[K];
};
