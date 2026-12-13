import { app } from './app.js';
import { seedDatabase } from './config/seed.js';

const port = Number(process.env.PORT ?? 4000);

seedDatabase()
  .catch((err) => {
    console.error('[Seed error]:', err);
  })
  .finally(() => {
    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  });
