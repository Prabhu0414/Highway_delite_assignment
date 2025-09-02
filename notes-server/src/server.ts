import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import config from './config';
import connectDB from './config/db';
import logger from './utils/logger';
import router from './routes';
import errorHandler from './middlewares/error.middleware';

const app = express();

// Security middlewares
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10kb' })); // small limit — tune for your needs
app.use(morgan('dev'));

// Basic rate limiter — tune in production (redis-backed more scalable)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit per window
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api', limiter);

// health
app.get('/health', (req, res) => res.json({ ok: true, uptime: process.uptime() }));

// main routes
app.use('/api', router);

// error handler
app.use(errorHandler);

// boot
const start = async () => {
  try {
    await connectDB(config.mongoURI);
    app.listen(config.PORT, () => {
      logger.info(`Server started on port ${config.PORT}`);
    });
  } catch (err) {
    logger.error('Failed to start server', err);
    process.exit(1);
  }
};

start();
