import { loadPortfolioContent } from './data/portfolio';

loadPortfolioContent().finally(() => import('./app.jsx'));
