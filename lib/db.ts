import 'server-only';
import {Pool} from 'pg';
import {drizzle} from 'drizzle-orm/node-postgres';
let pool: Pool | undefined;
export function getDb(){const url=process.env.DATABASE_URL;if(!url)throw new Error('DATABASE_URL is required');pool??=new Pool({connectionString:url,max:5});return drizzle(pool)}
