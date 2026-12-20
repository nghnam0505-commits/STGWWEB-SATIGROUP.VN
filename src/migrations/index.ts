import * as migration_20261220_013951_initial from './20261220_013951_initial';
import * as migration_20261220_020811_catalog from './20261220_020811_catalog';
import * as migration_20261220_051732_content from './20261220_051732_content';

export const migrations = [
  {
    up: migration_20261220_013951_initial.up,
    down: migration_20261220_013951_initial.down,
    name: '20261220_013951_initial',
  },
  {
    up: migration_20261220_020811_catalog.up,
    down: migration_20261220_020811_catalog.down,
    name: '20261220_020811_catalog',
  },
  {
    up: migration_20261220_051732_content.up,
    down: migration_20261220_051732_content.down,
    name: '20261220_051732_content'
  },
];
