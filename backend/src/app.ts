import express from 'express';
import cors from 'cors';
import router from './routes/index.ts';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', router);

export default app;
