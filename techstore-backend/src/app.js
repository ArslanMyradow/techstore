const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const config = require('./config');
const openapi = require('./docs/openapi');
const { notFoundHandler, errorHandler } = require('./middleware/error');

const app = express();

// За прокси Render/Koyeb — нужно для корректного IP в rate-limit
app.set('trust proxy', 1);

app.use(helmet());

// CORS: фронтенд (другой домен/порт) должен иметь возможность ходить в API
const allowAll = config.corsOrigins.includes('*');
app.use(
  cors({
    origin: allowAll ? true : config.corsOrigins,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['X-Cache'],
    maxAge: 600,
  })
);

app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// Swagger / OpenAPI
app.get('/api/docs.json', (_req, res) => res.json(openapi));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'TechStore API' }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/uploads', require('./routes/uploads'));

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
