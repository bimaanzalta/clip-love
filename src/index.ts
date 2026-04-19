import 'dotenv/config';
import { loadEnv } from './config/env';
import { buildContainer } from './composition-root';
import { buildApp } from './server';

const main = (): void => {
  const env = loadEnv();
  const container = buildContainer(env);
  const app = buildApp(container);

  app.listen(env.PORT, () => {
    container.logger.info('server listening', { port: env.PORT });
  });
};

main();
