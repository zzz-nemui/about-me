import { ManagedEntryPage, managedEntryMetadata, type ManagedRouteProps } from '../../managed-entry';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: ManagedRouteProps) {
  return managedEntryMetadata('pages', (await params).slug);
}

export default async function Page({ params }: ManagedRouteProps) {
  return <ManagedEntryPage collection="pages" slug={(await params).slug} />;
}
