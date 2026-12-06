import type { IDataObject, IExecuteFunctions, INode } from 'n8n-workflow';
import { mock } from 'vitest-mock-extended';

import { Sort } from '../Sort.node';

describe('Sort', () => {
	const sort = async (
		input: IDataObject[],
		sortField: Array<{ fieldName: string; order: 'ascending' | 'descending' }>,
		disableDotNotation = false,
	) => {
		const executeFunctions = mock<IExecuteFunctions>();
		executeFunctions.getInputData.mockReturnValue(input.map((json) => ({ json })));
		executeFunctions.getNode.mockReturnValue(mock<INode>());
		executeFunctions.getNodeParameter.mockImplementation((parameterName: string) => {
			if (parameterName === 'type') return 'simple';
			if (parameterName === 'options.disableDotNotation') return disableDotNotation;
			if (parameterName === 'sortFieldsUi') return { sortField };
			return undefined;
		});

		const [result] = await new Sort().execute.call(executeFunctions);
		return result.map((item) => item.json);
	};

	const input = [
		{ id: 1, name: 'delta' },
		{ id: 2, name: null },
		{ id: 3, name: 'Alpha' },
		{ id: 4 },
		{ id: 5, name: 'echo' },
		{ id: 6, name: null },
		{ id: 7, name: 'charlie' },
		{ id: 8, name: 'bravo' },
	];

	it.each([false, true])(
		'should sort strings around null and missing values (disableDotNotation: %s)',
		async (disableDotNotation) => {
			const ascending = await sort(
				input,
				[{ fieldName: 'name', order: 'ascending' }],
				disableDotNotation,
			);
			expect(ascending.map((item) => item.id)).toEqual([2, 4, 6, 3, 8, 7, 1, 5]);

			const descending = await sort(
				input,
				[{ fieldName: 'name', order: 'descending' }],
				disableDotNotation,
			);
			expect(descending.map((item) => item.id)).toEqual([5, 1, 7, 8, 3, 2, 4, 6]);
		},
	);

	it('should keep sorting null as 0 in number fields', async () => {
		const result = await sort(
			[{ value: 3 }, { value: null }, { value: -1 }, { value: 10 }],
			[{ fieldName: 'value', order: 'ascending' }],
		);

		expect(result.map((item) => item.value)).toEqual([-1, null, 3, 10]);
	});

	it('should treat null and missing values as equal and sort by the next field', async () => {
		const result = await sort(
			[
				{ id: 1, group: null, rank: 3 },
				{ id: 2, rank: 1 },
				{ id: 3, group: 'a', rank: 0 },
				{ id: 4, group: null, rank: 2 },
			],
			[
				{ fieldName: 'group', order: 'ascending' },
				{ fieldName: 'rank', order: 'ascending' },
			],
		);

		expect(result.map((item) => item.id)).toEqual([2, 4, 1, 3]);
	});
});
