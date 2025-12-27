
// src/jobs/orders.ts
import { Job } from 'bull';
import { Logger } from '../utils/logger';

const logger = new Logger('OrderJobs');

/**
 * Shape of expected job.data for order processing
 */
interface ProcessOrderData {
    orderId: string | number;
    items?: Array<{ sku: string; qty: number }>;
}

/**
 * Shape of expected job.data for inventory updates
 */
interface UpdateInventoryData {
    items: Array<{ sku: string; qty: number }>;
}

export async function processOrder(job: Job<ProcessOrderData>) {
    const { orderId, items = [] } = job.data || ({} as ProcessOrderData);

    logger.info(
        `Processing order ${orderId} with ${Array.isArray(items) ? items.length : 0} items`
    );

    // TODO: call API / DB / payment gateway; confirm payment; reserve inventory; publish events
    await new Promise((res) => setTimeout(res, 500)); // simulate async work

    return { status: 'processed', orderId, processedItems: items.length };
}

export async function updateInventory(job: Job) {
    const { items } = job.data || {};
    logger.info(`Updating inventory for ${Array.isArray(items) ? items.length : 0} items`);
    await new Promise(res => setTimeout(res, 400));
    return { status: 'inventory-updated', count: Array.isArray(items) ? items.length : 0 };
}
