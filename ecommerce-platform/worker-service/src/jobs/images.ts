import { Job } from 'bull';
import { Logger } from '../utils/logger';

const logger = new Logger('ImageJobs');

export async function processImageOptimization(job: Job) {
  const { imageUrl } = job.data || {};
  logger.info(`Optimizing image: ${imageUrl}`);
  // TODO: use sharp/imagemagick
  await new Promise(res => setTimeout(res, 300));
  return { status: 'optimized', imageUrl };
}

export async function generateThumbnail(job: Job) {
  const { imageUrl, size = 128 } = job.data || {};
  logger.info(`Generating thumbnail for ${imageUrl} at size ${size}px`);
  await new Promise(res => setTimeout(res, 300));
  return { status: 'thumbnail-generated', imageUrl, size };
}
