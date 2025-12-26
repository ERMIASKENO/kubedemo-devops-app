
// src/jobs/orders.ts
import { Job } from 'bull';
import { Logger } from '../utils/logger';

const logger = new Logger('OrderJobs');

export async function processOrder(job: Job) {
    const { orderId, items } = job.data || {};
  logger  logger.info(`Processing order ${orderId} with ${Array.isArray(items) ? items.length : 0} items`);
    await new Promise(res => setTimeout(res, 500));
    return { status: 'processed', orderId };
}

export async function updateInventory(job: Job) {
    const { items } = job.data || {};
    logger.info(`Updating inventory for ${Array.isArray(items) ? items.length : 0} items`);
    await new Promise(res => setTimeout(res, 400));
    return { status: 'inventory-updated', count: Array.isArray(items) ? items.length : 0 };
