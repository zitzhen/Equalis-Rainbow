import { drizzle } from 'drizzle-orm/d1'
import * as schema from '../../db/schema'
import { useDatabase } from './bindings'

/**
 * A Drizzle client bound to the request's D1 database.
 *
 * One client per request keeps the Worker stateless between requests, which is
 * the only way a D1 binding may be used.
 */
export function useDb(event: Parameters<typeof useDatabase>[0]) {
  return drizzle(useDatabase(event), { schema })
}

export { schema }
