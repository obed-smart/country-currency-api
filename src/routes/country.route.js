import express from 'express';
import {
  getCountries,
  refreshCountries,
  getCountryByName,
  deleteCountry,
  getSummaryImage,
} from '../controllers/countryController.js';

const router = express.Router();

router.post('/refresh', refreshCountries);

router
  .get('/image', getSummaryImage)
  .get('/', getCountries)
  .get('/:name', getCountryByName)
  .delete('/:name', deleteCountry);

export default router;
