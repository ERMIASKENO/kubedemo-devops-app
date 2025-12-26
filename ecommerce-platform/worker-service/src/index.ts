import Queue from 'bull';
import { Logger } from './utils/logger';
import {
    processOrderConfirmationEmail,
    processPaymentEmail,
    processShippingEmail
} from './jobs/email';
import {
    processImageOptimization,
    generateThumbnail
} from './jobs/images';
import {
    processOrder,
    updateInventory
} from './jobs/orders';

const logger = new Logger('Worker');

// Initialize queues
const emailQueue = new Queue('emails', {
    redis: {
        host: process.env.REDIS_HOST || 'redis',
        port: parseInt(process.env.REDIS_PORT || '6379'),
    },
});

const imageQueue = new Queue('images', {
    redis: {
        host: process.env.REDIS_HOST || 'redis',
        port: parseInt(process.env.REDIS_PORT || '6379'),
    },
});

const orderQueue = new Queue('orders', {
    redis: {
        host: process.env.REDIS_HOST || 'redis',
        port: parseInt(process.env.REDIS_PORT || '6379'),
    },
});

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

// Event listeners
emailQueue.on('completed', (job) => {
    logger.info(`Email job ${job.id} completed`);
});

emailQueue.on('failed', (job, err) => {
    logger.error(`Email job ${job.id} failed:`, err);
});

imageQueue.on('completed', (job) => {
    logger.info(`Image job ${job.id} completed`);
});

imageQueue.on('failed', (job, err) => {
    logger.error(`Image job ${job.id} failed:`, err);
});

orderQueue.on('completed', (job) => {
    logger.info(`Order job ${job.id} completed`);
});

orderQueue.on('failed', (job, err) => {
    logger.error(`Order job ${job.id} failed:`, err);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
    logger.info('SIGTERM received, closing queues...');
    await emailQueue.close();
    await imageQueue.close();
    await orderQueue.close();
    process.exit(0);
});

logger.info('Worker service started and listening for jobs');
