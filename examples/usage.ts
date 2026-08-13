/**
 * Usage Examples - Demonstrating the Single Source of Truth pattern
 */

import { BrokerWrapper } from '../utils/broker-wrapper';
import { ServiceTypes, getAllServiceSchemas } from '../services';

// =============================================================================
// BROKER SETUP
// =============================================================================

async function setupBroker() {
  const broker = new BrokerWrapper<ServiceTypes>({
    nodeID: 'studio-service',
    transporter: 'NATS',
    logger: true,
  });

  for (const schema of getAllServiceSchemas()) {
    broker.createService(schema);
  }

  await broker.start();
  return broker;
}

// =============================================================================
// USAGE EXAMPLES
// =============================================================================

async function examples(broker: BrokerWrapper<ServiceTypes>) {
  // Example 1: Basic type-safe call
  const studioResult = await broker.service.studio.getStudioByUUID({
    studio_id: '123e4567-e89b-12d3-a456-426614174000',
  });

  if (studioResult.response) {
    console.log('Studio name:', studioResult.response.name);
  }

  // Example 2: Cross-service calls
  const userResult = await broker.service.users.getByEmail({
    email: 'user@example.com',
  });

  if (userResult.response) {
    const productsResult = await broker.service.product.getByStudioId({
      studio_id: studioResult.response?.id || '',
      limit: 10,
      offset: 0,
    });
    console.log('Products:', productsResult.response);
  }

  // Example 3: Create operations
  const newStudio = await broker.service.studio.createStudio({
    user_id: userResult.response?.id || '',
    name: 'My New Studio',
    criya_url: 'my-new-studio',
  });

  const newProduct = await broker.service.product.create({
    studio_id: newStudio.response?.id || '',
    title: 'Consulting Session',
    description: '1-hour consulting session',
    price: 150,
  });

  // Example 4: Update operations
  if (newStudio.response) {
    await broker.service.studio.updatePublic({
      studio_id: newStudio.response.id,
      published: true,
    });

    await broker.service.studio.updateStudioSettings({
      studio_id: newStudio.response.id,
      theme: 'dark',
      logo_url: 'https://example.com/logo.png',
    });
  }

  void newProduct;
}

// =============================================================================
// CONTROLLER USAGE EXAMPLE
// =============================================================================

class BaseController {
  static broker: BrokerWrapper<ServiceTypes>;
}

class StudioController extends BaseController {
  static async getStudioWithProducts(studioId: string) {
    const studio = await this.broker.service.studio.getStudioByUUID({
      studio_id: studioId,
    });

    if (studio.error || !studio.response) {
      return studio;
    }

    const products = await this.broker.service.product.getByStudioId({
      studio_id: studioId,
      limit: 100,
    });

    return {
      response: {
        ...studio.response,
        products: products.response || [],
      },
      error: null,
    };
  }
}

// =============================================================================
// MAIN
// =============================================================================

async function main() {
  const broker = await setupBroker();
  await examples(broker);
  await broker.stop();
}

export { setupBroker, examples, BaseController, StudioController, main };
