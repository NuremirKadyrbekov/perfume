import {z} from 'zod';

// Admin categories use UUIDs, independently of the public catalog's category slugs.
export const adminProductFiltersSchema=z.object({
 gender:z.enum(['','men','women','unisex']).default(''),
 category:z.union([z.literal(''),z.uuid()]).default(''),
});
