import winston from 'winston';

export class Logger {
    private logger: winston.Logger;

    constructor(label: string) {
        this.logger = winston.createLogger({
            defaultMeta: { service: label },
            format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.errors({ stack: true }),
                winston.format.json()
            ),
            transports: [
                new winston.transports.File({ filename: 'worker-error.log', level: 'error' }),
                new winston.transports.File({ filename: 'worker-combined.log' }),
            ],
        });

        if (process.env.NODE_ENV !== 'production') {
            this.logger.add(
                new winston.transports.Console({
                    format: winston.format.simple(),
                })
            );
        }
    }

    info(message: string, ...args: any[]) {
        this.logger.info(message, ...args);
    }

    error(message: string, ...args: any[]) {
        this.logger.error(message, ...args);
    }

    warn(message: string, ...args: any[]) {
        this.logger.warn(message, ...args);
    }

    debug(message: string, ...args: any[]) {
        this.logger.debug(message, ...args);
    }
}
