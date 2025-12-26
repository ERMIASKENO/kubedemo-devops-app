import nodemailer from 'nodemailer';
import { Logger } from '../utils/logger';

const logger = new Logger('EmailJobs');

const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: parseInt(process.env.MAIL_PORT || '587'),
    secure: process.env.MAIL_SECURE === 'true',
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
    },
});

export const processOrderConfirmationEmail = async (job: any) => {
    try {
        const { orderId, email, orderNumber } = job.data;

        logger.info(`Processing order confirmation email for order ${orderId}`);

        await transporter.sendMail({
            from: process.env.MAIL_FROM || 'noreply@ecommerce.com',
            to: email,
            subject: `Order Confirmation - #${orderNumber}`,
            html: `
        <h2>Order Confirmation</h2>
        <p>Thank you for your order!</p>
        <p>Order Number: <strong>#${orderNumber}</strong></p>
        <p>We'll send you an update when it ships.</p>
      `,
        });

        return { success: true, orderId };
    } catch (error) {
        logger.error('Order confirmation email failed:', error);
        throw error;
    }
};

export const processPaymentEmail = async (job: any) => {
    try {
        const { transactionId, email, amount } = job.data;

        logger.info(`Processing payment email for transaction ${transactionId}`);

        await transporter.sendMail({
            from: process.env.MAIL_FROM || 'noreply@ecommerce.com',
            to: email,
            subject: 'Payment Receipt',
            html: `
        <h2>Payment Receipt</h2>
        <p>Your payment has been received.</p>
        <p>Amount: $${amount}</p>
        <p>Transaction ID: ${transactionId}</p>
      `,
        });

        return { success: true, transactionId };
    } catch (error) {
        logger.error('Payment email failed:', error);
        throw error;
    }
};

export const processShippingEmail = async (job: any) => {
    try {
        const { orderId, email, trackingNumber } = job.data;

        logger.info(`Processing shipping email for order ${orderId}`);

        await transporter.sendMail({
            from: process.env.MAIL_FROM || 'noreply@ecommerce.com',
            to: email,
            subject: `Your Order Has Shipped`,
            html: `
        <h2>Your Order Has Shipped!</h2>
        <p>Tracking Number: <strong>${trackingNumber}</strong></p>
        <p>Click to track your package.</p>
      `,
        });

        return { success: true, orderId };
    } catch (error) {
        logger.error('Shipping email failed:', error);
        throw error;
    }
};
