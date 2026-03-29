// @ts-expect-error — babel-plugin-inline-import loads .sql files as strings
import migration0000 from './migrations/0000_init.sql';

// Migration format required by drizzle-orm/expo-sqlite useMigrations
const migrations = {
  journal: {
    entries: [
      {
        idx: 0,
        when: 0,
        tag: '0000_init',
        breakpoints: true,
      },
    ],
  },
  migrations: {
    '0000_init': migration0000 as string,
  },
};

export default migrations;
