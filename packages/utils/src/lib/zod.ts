const check =
	(pattern: RegExp, message: string) =>
	(ctx: { value: string; issues: object[] }) => {
		if (!pattern.test(ctx.value)) {
			ctx.issues.push({ code: 'custom', message, input: ctx.value })
		}
	}

// Matches at least `min` occurrences of a character class, anywhere in the string
const atLeast = (char: string, min: number) =>
	new RegExp(`(?:${char}[^]*?){${min}}`)

export const minUpper = (
	min: number,
	message = `Must contain at least ${min} uppercase letter(s)`
) => check(atLeast('[A-Z]', min), message)

export const minLower = (
	min: number,
	message = `Must contain at least ${min} lowercase letter(s)`
) => check(atLeast('[a-z]', min), message)

export const minNumber = (
	min: number,
	message = `Must contain at least ${min} number(s)`
) => check(atLeast('[0-9]', min), message)

export const minSymbol = (
	min: number,
	message = `Must contain at least ${min} special character(s)`
) => check(atLeast('[^A-Za-z0-9]', min), message)
