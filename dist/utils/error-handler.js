import { logger } from '../config/logger';
export function handleGlobalErrors() {
    process.on('uncaughtException', (error) => {
        logger.error('Uncaught Exception', { error });
        process.exit(1);
    });
    process.on('unhandledRejection', (reason, promise) => {
        logger.error('Unhandled Rejection', { reason, promise });
        process.exit(1);
    });
}
