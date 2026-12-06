import Link from 'next/link';
import { CategoryNavigation } from '../components/knowledge/CategoryNavigation';
import { ProfileOverview } from '../components/profile/ProfileOverview';
import { PublishedHome, PublishedTools } from '../components/profile/PublishedTools';
import { SiteHeader } from '../components/profile/SiteHeader';
import { Card, CardContent } from '../components/ui/Card';
import { profile } from '../content/profile';
import { articleCategories, articles } from '../content/articles';
import { siteContent } from '../content/site';

export default function Home() {
  const categories = articleCategories
    .map((category) => ({
      ...category,
      articles: articles.filter((article) => article.category === category.slug),
    }))
    .filter((category) => category.articles.length > 0);

  const links = [
    ...(profile.experience.length || profile.skills.length ? [{ title: siteContent.profileNavigationLabel, href: '#profile' }] : []),
    ...(profile.projects.length ? [{ title: profile.headings.projects, href: '#projects' }] : []),
    ...(categories.length ? [{ title: siteContent.articlesHeading, href: '#articles' }] : []),
  ];

  return (
    <PublishedHome>
      <SiteHeader brand={<Link href="/">{siteContent.brand}</Link>} links={links} />
      <main className="mx-auto max-w-6xl px-[clamp(1rem,5vw,3rem)] pb-[clamp(3rem,9vw,6rem)]">
        <ProfileOverview
          profile={profile}
          actions={categories.length > 0 && (
            <a
              className="mt-6 inline-flex items-center gap-[0.65rem] rounded-lg bg-primary px-4 py-[0.6rem] text-[0.9rem] font-[680] text-primary-foreground! no-underline hover:bg-[#492b89]"
              href="#articles"
            >
              {siteContent.readArticlesLabel} <span aria-hidden="true">↓</span>
            </a>
          )}
        />
        <PublishedTools heading={siteContent.toolsHeading} />
        {categories.length > 0 && (
          <section id="articles" className="mt-[clamp(2.25rem,6vw,4.75rem)]" aria-labelledby="articles-heading">
            <h2 id="articles-heading" className="m-0 mb-[0.65rem] text-[clamp(1.35rem,3vw,1.8rem)] tracking-[-0.04em]">{siteContent.articlesHeading}</h2>
            <CategoryNavigation categories={categories} />
            <div className="mt-[1.2rem] grid grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] gap-5">
              {categories.map(({ slug, title, articles: entries }) => (
                <section key={slug} id={slug}>
                  <h3 className="m-0 mb-[0.65rem] text-[0.85rem] text-muted-foreground">{title}</h3>
                  <ul className="m-0 grid list-none gap-[0.65rem] p-0">
                    {entries.map((article) => (
                      <li key={article.slug}>
                        <Card className="transition-colors duration-180 hover:border-[#b7a4dc] hover:bg-[#fcfaff] motion-reduce:transition-none">
                          <CardContent className="p-0">
                            <Link
                              className="flex min-h-28 items-start justify-between gap-4 rounded-xl px-5 py-[1.15rem] text-card-foreground! no-underline wrap-anywhere"
                              href={`/knowledge/${slug}/${article.slug}/`}
                            >
                              <div className="min-w-0">
                                <h4 className="m-0 text-[1.05rem]">{article.title}</h4>
                                <p className="m-0 mt-[0.45rem] text-[0.9rem] text-muted-foreground">{article.description}</p>
                              </div>
                              <span className="text-[1.15rem] text-primary" aria-hidden="true">↗</span>
                            </Link>
                          </CardContent>
                        </Card>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </section>
        )}
      </main>
    </PublishedHome>
  );
}
