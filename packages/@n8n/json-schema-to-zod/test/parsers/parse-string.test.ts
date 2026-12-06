import { z } from 'zod';

import { parseString } from '../../src/parsers/parse-string';

describe('parseString', () => {
	const run = (schema: z.ZodString, data: unknown) => schema.safeParse(data);

	test('DateTime format', () => {
		const datetime = '2018-11-13T20:20:39Z';

		const code = parseString({
			type: 'string',
			format: 'date-time',
			errorMessage: { format: 'hello' },
		});

		expect(code).toMatchZod(z.string().datetime({ offset: true, message: 'hello' }));

		expect(run(code, datetime)).toEqual({ success: true, data: datetime });
	});

	test('email', () => {
		expect(
			parseString({
				type: 'string',
				format: 'email',
			}),
		).toMatchZod(z.string().email());
	});

	test('ip', () => {
		expect(
			parseString({
				type: 'string',
				format: 'ip',
			}),
		).toMatchZod(z.string().ip());

		expect(
			parseString({
				type: 'string',
				format: 'ipv6',
			}),
		).toMatchZod(z.string().ip({ version: 'v6' }));
	});

	test('uri', () => {
		expect(
			parseString({
				type: 'string',
				format: 'uri',
			}),
		).toMatchZod(z.string().url());
	});

	test('uuid', () => {
		expect(
			parseString({
				type: 'string',
				format: 'uuid',
			}),
		).toMatchZod(z.string().uuid());
	});

	test('time', () => {
		const schema = parseString({ type: 'string', format: 'time' });

		for (const value of [
			'12:30',
			'12:30:00',
			'12:30:00.123',
			'12:30:00Z',
			'12:30:00+02:00',
			'12:30:00-05:30',
		]) {
			expect(run(schema, value)).toEqual({ success: true, data: value });
		}

		for (const value of ['24:00:00', '12:60:00', 'noon', '12:30:00+2', '12:30:00+0200']) {
			expect(run(schema, value).success).toBe(false);
		}

		expect(run(schema, 'noon').error?.issues[0].message).toBe('Invalid time');
	});

	test('time with errorMessage', () => {
		const result = run(
			parseString({ type: 'string', format: 'time', errorMessage: { format: 'bad time' } }),
			'noon',
		);

		expect(result.success).toBe(false);
		expect(result.error?.issues[0].message).toBe('bad time');
	});

	test('date', () => {
		expect(
			parseString({
				type: 'string',
				format: 'date',
			}),
		).toMatchZod(z.string().date());
	});

	test('duration', () => {
		expect(
			parseString({
				type: 'string',
				format: 'duration',
			}),
		).toMatchZod(z.string().duration());
	});

	test('base64', () => {
		expect(
			parseString({
				type: 'string',
				contentEncoding: 'base64',
			}),
		).toMatchZod(z.string().base64());

		expect(
			parseString({
				type: 'string',
				contentEncoding: 'base64',
				errorMessage: {
					contentEncoding: 'x',
				},
			}),
		).toMatchZod(z.string().base64('x'));

		expect(
			parseString({
				type: 'string',
				format: 'binary',
			}),
		).toMatchZod(z.string().base64());

		expect(
			parseString({
				type: 'string',
				format: 'binary',
				errorMessage: {
					format: 'x',
				},
			}),
		).toMatchZod(z.string().base64('x'));
	});

	test('should accept errorMessage', () => {
		expect(
			parseString({
				type: 'string',
				format: 'ipv4',
				pattern: 'x',
				minLength: 1,
				maxLength: 2,
				errorMessage: {
					format: 'ayy',
					pattern: 'lmao',
					minLength: 'deez',
					maxLength: 'nuts',
				},
			}),
		).toMatchZod(
			z
				.string()
				.ip({ version: 'v4', message: 'ayy' })
				.regex(new RegExp('x'), 'lmao')
				.min(1, 'deez')
				.max(2, 'nuts'),
		);
	});
});
