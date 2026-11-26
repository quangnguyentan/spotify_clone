import { getFrontendOrigins } from './frontend-origins';

describe('getFrontendOrigins', () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const originalFrontendUrls = process.env.FRONTEND_URLS;

  afterEach(() => {
    if (originalNodeEnv === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = originalNodeEnv;
    }

    if (originalFrontendUrls === undefined) {
      delete process.env.FRONTEND_URLS;
    } else {
      process.env.FRONTEND_URLS = originalFrontendUrls;
    }
  });

  it('uses the configured frontend origins', () => {
    process.env.FRONTEND_URLS =
      ' https://app.example.com/, https://preview.example.com ';

    expect(getFrontendOrigins()).toEqual([
      'https://app.example.com',
      'https://preview.example.com',
    ]);
  });

  it('uses localhost as the non-production default', () => {
    delete process.env.FRONTEND_URLS;
    process.env.NODE_ENV = 'development';

    expect(getFrontendOrigins()).toEqual(['http://localhost:3000']);
  });

  it('requires configured origins in production', () => {
    delete process.env.FRONTEND_URLS;
    process.env.NODE_ENV = 'production';

    expect(() => getFrontendOrigins()).toThrow(
      'FRONTEND_URLS must be configured in production.',
    );
  });
});
