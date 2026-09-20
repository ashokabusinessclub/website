import * as migration_20260920_120000 from './20260920_120000';
import * as migration_20260831_190822 from './20260831_190822';
import * as migration_20260901_073000 from './20260901_073000';
import * as migration_20260901_121500 from './20260901_121500';
import * as migration_20260901_124500 from './20260901_124500';
import * as migration_20260901_130000 from './20260901_130000';

export const migrations = [
  {
    up: migration_20260831_190822.up,
    down: migration_20260831_190822.down,
    name: '20260831_190822'
  },
  {
    up: migration_20260901_073000.up,
    down: migration_20260901_073000.down,
    name: '20260901_073000'
  },
  {
    up: migration_20260901_121500.up,
    down: migration_20260901_121500.down,
    name: '20260901_121500'
  },
  {
    up: migration_20260901_124500.up,
    down: migration_20260901_124500.down,
    name: '20260901_124500'
  },
  {
    up: migration_20260901_130000.up,
    down: migration_20260901_130000.down,
    name: '20260901_130000'
  },
  {
    up: migration_20260920_120000.up,
    down: migration_20260920_120000.down,
    name: '20260920_120000'
  },
];
