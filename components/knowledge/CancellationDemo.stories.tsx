import type { Meta, StoryObj } from '@storybook/react-vite';
import { CancellationDemo } from './CancellationDemo';

const meta = { component: CancellationDemo } satisfies Meta<typeof CancellationDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NearMachinePrecision: Story = {};

export const LargerInput: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: '10 の指数' }), '-1');
    await canvas.findByText('4.8808848170151547e-2');
  },
};
