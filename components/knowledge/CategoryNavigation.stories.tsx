import type { Meta, StoryObj } from '@storybook/react-vite';
import { CategoryNavigation } from './CategoryNavigation';

const meta = {
  component: CategoryNavigation,
} satisfies Meta<typeof CategoryNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

const categories = [
  { slug: 'mathematical-foundations', title: 'Mathematical foundations' },
  { slug: 'numerical-computing', title: 'Numerical computing' },
];

export const MultipleCategories: Story = {
  args: { categories },
};

export const SingleCategory: Story = {
  args: { categories: categories.slice(0, 1) },
};
