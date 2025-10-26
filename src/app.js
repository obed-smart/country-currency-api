import express from 'express';
import countryRoutes from './routes/country.route.js';
import { getStatus } from './controllers/countryController.js';

const app = express();
app.use(express.json());

app.use('/countries', countryRoutes);
app.get('/status', getStatus);

app.get('/', (req, res) => {
  res.json({ message: 'API is running 🚀' });
});

export default app;
