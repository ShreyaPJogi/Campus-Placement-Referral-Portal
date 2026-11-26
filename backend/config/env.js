function loadConfig(env = process.env) {
  const missing = ['MONGO_URI', 'JWT_SECRET'].filter((key) => !env[key]?.trim());
  if (missing.length) {
    throw new Error(`Missing required environment variable${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}.`);
  }

  const isProduction = env.NODE_ENV === 'production';
  if (isProduction && Buffer.byteLength(env.JWT_SECRET, 'utf8') < 32) {
    throw new Error('JWT_SECRET must be at least 32 bytes in production.');
  }

  const configuredFrontendUrl = env.FRONTEND_URL?.trim();
  if (isProduction && !configuredFrontendUrl) {
    throw new Error('FRONTEND_URL must be set to the deployed frontend origin in production.');
  }

  const frontendUrls = (configuredFrontendUrl || 'http://localhost:5173')
    .split(',')
    .map((url) => url.trim());
  if (frontendUrls.some((url) => !url)) {
    throw new Error('FRONTEND_URL must contain one or more comma-separated origins.');
  }

  const frontendOrigins = frontendUrls.map((frontendUrl) => {
    let parsedFrontendUrl;
    try {
      parsedFrontendUrl = new URL(frontendUrl);
    } catch {
      throw new Error('FRONTEND_URL must contain valid absolute URL origins.');
    }

    if (
      !['http:', 'https:'].includes(parsedFrontendUrl.protocol)
      || parsedFrontendUrl.pathname !== '/'
      || parsedFrontendUrl.search
      || parsedFrontendUrl.hash
      || parsedFrontendUrl.username
      || parsedFrontendUrl.password
    ) {
      throw new Error('Each FRONTEND_URL entry must contain only an http(s) origin, without a path or credentials.');
    }

    if (isProduction && parsedFrontendUrl.protocol !== 'https:') {
      throw new Error('Every FRONTEND_URL entry must use HTTPS in production.');
    }

    return parsedFrontendUrl.origin;
  });

  const port = Number(env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }

  return {
    port,
    frontendOrigins: [...new Set(frontendOrigins)],
  };
}

module.exports = loadConfig;
