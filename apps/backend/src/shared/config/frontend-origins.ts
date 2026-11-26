export const getFrontendOrigins = (): string[] => {
  const configuredOrigins = process.env.FRONTEND_URLS?.split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (configuredOrigins?.length) {
    return configuredOrigins;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('FRONTEND_URLS must be configured in production.');
  }

  return ['http://localhost:3000'];
};
