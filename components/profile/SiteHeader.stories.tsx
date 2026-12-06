import type { Meta, StoryObj } from '@storybook/react-vite';
import { SiteHeader } from './SiteHeader';

const meta = { component: SiteHeader, args: { brand: 'Example site' } } satisfies Meta<typeof SiteHeader>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Home: Story = {
  args: { links: [{ title: 'Profile', href: '#profile' }, { title: 'Articles', href: '#articles' }] },
};
export const Article: Story = {};
