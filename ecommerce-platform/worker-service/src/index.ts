
import Queue from 'bull';
import { Logger } from './utils/logger';

import {
    processOrderConfirmationEmail,
    processPaymentEmail,
    processShippingEmail,
} from './jobs/email';

import {
    processImageOptimization,
    generateThumbnail,
} from './jobs/images';

import {
    processOrder,
    updateInventory,
} from './jobs/orders';

const logger = new Logger('Worker');

// Redis connection config, overridable via env
const redisHost = process.env.REDIS_HOST || 'redis';
const redisPort = parseInt(process.env.REDIS_PORT || '6379', 10);
const redisPassword = process.env.REDIS_PASSWORD || undefined;

// Initialize queues
const emailQueue = new Queue('emails', {
    redis: {
        host: redisHost,
        port: redisPort,
        password: redisPassword,
    },
});

const imageQueue = new Queue('images', {
    redis: {
        host: redisHost,
        port: redisPort,
        password: redisPassword,
    },
});

const orderQueue = new Queue('orders', {
    redis: {
        host: redisHost,
        port: redisPort,
        password: redisPassword,
    },
});

// ----------------------
// Register job processors
// ----------------------

// Email job processors
emailQueue.process('order-confirmation', 5, processOrderConfirmationEmail);
emailQueue.process('payment-receipt', 5, processPaymentEmail);
emailQueue.process('shipping-notification', 5, processShippingEmail);

// Image job processors
imageQueue.process('optimize', 3, processImageOptimization);
imageQueue.process('thumbnail', 3, generateThumbnail);

// Order job processors
orderQueue.process('process-order', 2, processOrder);
orderQueue.process('update-inventory', 5, updateInventory);

// ----------------------
// Event listeners (logs)
// ----------------------
emailQueue.on('completed', (job) => {
    logger.info(`Email job ${job.id} completed`);
});
emailQueue.on('failed', (job, err) => {
    logger.error(`Email job ${job?.id ?? 'unknown'} failed:`, err);
});

imageQueue.on('completed', (job) => {
    logger.info(`Image job ${job.id} completed`);
});
imageQueue.on('failed', (job, err) => {
    logger.error(`Image job ${job?.id ?? 'unknown'} failed:`, err);
});

orderQueue.on('completed', (job) => {
    logger.info(`Order job ${job.id} completed`);
});
orderQueue.on('failed', (job, err) => {
    logger.error(`Order job ${job?.id ?? 'unknown'} failed:`, err);
});

// ----------------------
// Graceful shutdown
// ----------------------
async function shutdown(signal: string) {
    try {
        logger.info(`${signal} received, closing queues...`);
        await Promise.allSettled([
            emailQueue.close(),
            imageQueue.close(),
            orderQueue.close(),
        ]);
    } catch (e) {
        logger.error('Error during shutdown:', e);
    } finally {
        process.exit(0);
    }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

logger.info('Worker service started, listening for jobs...');