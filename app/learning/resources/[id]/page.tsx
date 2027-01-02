import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { learningRobots } from '@/lib/learning/seo';
import { SITE_ORIGIN } from '@/lib/tool-discovery';
import { publishedLearningArticle } from '@/lib/learning/published';
import styles from '../../learning.module.css';

type Props = { params: Promise<{ id: string }> };

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const article = await publishedLearningArticle(id);
  if (!article) notFound();

  const title = `${article.title} | Linkoteq`;
  const canonical = `${SITE_ORIGIN}/learning/resources/${article.id}`;
  return {
    title,
    description: article.summary,
    robots: learningRobots(),
    alternates: { canonical },
    openGraph: {
      type: 'article', title, description: article.summary, url: canonical, siteName: 'Linkoteq',
      publishedTime: article.published_at ?? undefined,
    },
    twitter: {
      card: 'summary',
      title,
      description: article.summary,
    },
  };
}

export default async function PublishedResourcePage({ params }: Props) {
  const { id } = await params;
  const article = await publishedLearningArticle(id);
  if (!article) notFound();

  const canonical = `${SITE_ORIGIN}/learning/resources/${article.id}`;
  const articleMetadata = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: article.title,
        description: article.summary,
        datePublished: article.published_at,
        mainEntityOfPage: canonical,
        publisher: { '@type': 'Organization', name: 'Linkoteq', url: SITE_ORIGIN },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Resources & Learning', item: `${SITE_ORIGIN}/learning` },
          { '@type': 'ListItem', position: 2, name: article.title, item: canonical },
        ],
      },
    ],
  };

  return <main className={styles.page}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html: JSON.stringify(articleMetadata).replace(/</g, '\\u003c'),
    }} />
    <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
      <Link href="/learning">Resources &amp; Learning</Link>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{article.title}</span>
    </nav>
    <article>
      <header className={styles.hero}>
        <p>{[article.category, article.subtopic].filter(Boolean).join(' / ')}</p>
        <h1>{article.title}</h1>
        <p>{article.summary}</p>
      </header>
      <div className={styles.articleBody}>{article.body}</div>
    </article>
  </main>;
}
