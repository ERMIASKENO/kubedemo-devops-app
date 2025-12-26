import { Job } from 'bull';
import { Logger } from '../utils/logger';

const logger = new Logger('EmailJobs');

export async function processOrderConfirmationEmail(job: Job) {
  const { to, orderId } = job.data || {};
  logger.info(`Sending order confirmation to ${to} for order ${orderId}`);
  // TODO: integrate with email provider (SendGrid/SMTP)
  await new Promise(res => setTimeout(res, 200)); // simulate work
  return { status: 'sent', type: 'order-confirmation', orderId };
}

export async function processPaymentEmail(job: Job) {
  const { to, amount } = job.data || {};
  logger.info(`Sending payment receipt to ${to} for amount ${amount}`);
  await new Promise(res => setTimeout(res, 200));
  return { status: 'sent', type: 'payment-receipt', amount };
}

export async function processShippingEmail(job: Job) {
  const { to, tracking } = job.data || {};
  logger.info(`Sending shipping notification to ${to} with tracking ${tracking}`);
  await new Promise(res => setTimeout(res, 200));
  return { status: 'sent', type: 'shipping-notification', tracking };
}
