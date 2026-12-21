import * as migration_20261220_013951_initial from './20261220_013951_initial';
import * as migration_20261220_020811_catalog from './20261220_020811_catalog';
import * as migration_20261220_051732_content from './20261220_051732_content';
import * as migration_20261220_052540_leads from './20261220_052540_leads';
import * as migration_20261220_053526_seo from './20261220_053526_seo';
import * as migration_20261220_101246_content_visuals from './20261220_101246_content_visuals';
import * as migration_20261221_142510_media_sizes from './20261221_142510_media_sizes';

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
    name: '20261220_051732_content',
  },
  {
    up: migration_20261220_052540_leads.up,
    down: migration_20261220_052540_leads.down,
    name: '20261220_052540_leads',
  },
  {
    up: migration_20261220_053526_seo.up,
    down: migration_20261220_053526_seo.down,
    name: '20261220_053526_seo',
  },
  {
    up: migration_20261220_101246_content_visuals.up,
    down: migration_20261220_101246_content_visuals.down,
    name: '20261220_101246_content_visuals',
  },
  {
    up: migration_20261221_142510_media_sizes.up,
    down: migration_20261221_142510_media_sizes.down,
    name: '20261221_142510_media_sizes'
  },
];
