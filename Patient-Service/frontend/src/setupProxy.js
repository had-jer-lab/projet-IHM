const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  // Proxy API requests to backend
  app.use(
    '/api',
    createProxyMiddleware({
      target: process.env.REACT_APP_API_URL || 'http://localhost:5003',
      changeOrigin: true,
      logLevel: 'debug'
    })
  );

  // Proxy uploads/static files to backend
  app.use(
    '/uploads',
    createProxyMiddleware({
      target: process.env.REACT_APP_API_URL || 'http://localhost:5003',
      changeOrigin: true,
      logLevel: 'debug'
    })
  );
};
