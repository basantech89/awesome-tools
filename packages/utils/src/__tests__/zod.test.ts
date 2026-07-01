import * as z from 'zod/v4'

import { minLower, minNumber, minSymbol, minUpper } from '../lib/zod.js'

describe('password checks', () => {
	it.each([
		[minUpper, 'aBcd', 'aBcD'],
		[minLower, 'AbCD', 'AbCd'],
		[minNumber, 'a1bc', 'a1b2'],
		[minSymbol, 'a!bc', 'a!b?']
	])('counts occurrences anywhere (case %#)', (check, tooFew, enough) => {
		const schema = z.string().check(check(2))

		expect(schema.safeParse(tooFew).success).toBe(false)
		expect(schema.safeParse(enough).success).toBe(true)
	})
})
