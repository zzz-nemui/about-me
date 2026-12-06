import type { Meta, StoryObj } from '@storybook/react-vite';
import { SiteHeader } from './SiteHeader';

const meta = { component: SiteHeader } satisfies Meta<typeof SiteHeader>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Home: Story = {
  args: { links: [{ title: 'プロフィール', href: '#profile' }, { title: '記事', href: '#articles' }] },
};
export const Article: Story = {};
