import Link from 'next/link';
import {ArrowUpRight,ArrowRight} from 'lucide-react';
import {learningRobots} from '@/lib/learning/seo';
import type {Metadata} from 'next';
import {publishedTutorials} from '@/lib/workbooks/tutorials';
import {unifiedCatalog} from '@/lib/unified-product-catalog-server';
import {getWorkbook,workbookPath} from '@/lib/workbooks/catalog';
import styles from '../learning.module.css';
export const dynamic='force-dynamic';
const tutorialsTitle='Linkoteq Tutorials | Structural Engineering Excel Videos';
const tutorialsDescription='Explore published Linkoteq engineering workbook video tutorials and their corresponding calculation resources.';
const tutorialsCanonical='https://www.linkoteq.com/learning/tutorials';
export const metadata:Metadata={robots:learningRobots(),title:tutorialsTitle,description:tutorialsDescription,alternates:{canonical:tutorialsCanonical},openGraph:{title:tutorialsTitle,description:tutorialsDescription,url:tutorialsCanonical},twitter:{card:'summary',title:tutorialsTitle,description:tutorialsDescription}};
const tutorialsSchema=JSON.stringify({'@context':'https://schema.org','@type':'CollectionPage',name:tutorialsTitle,description:tutorialsDescription,url:tutorialsCanonical,isPartOf:{'@type':'WebSite',name:'Linkoteq',url:'https://www.linkoteq.com'}}).replace(/</g,'\\u003c');
export default async function TutorialsPage(){
 const [tutorials,catalog]=await Promise.all([publishedTutorials(),unifiedCatalog()]);
 return <main className={styles.page}><script type="application/ld+json" dangerouslySetInnerHTML={{__html:tutorialsSchema}}/><nav className={styles.breadcrumbs}><Link href="/learning">Resources &amp; eLearning</Link></nav><header className={styles.hero}><h1>Linkoteq Tutorials</h1><p>Short engineering tutorials and related calculation resources.</p><p>Engineering module catalog: {catalog.synchronization} synchronization; {catalog.reconciliation.classifiedWebsite} classified website module routes and {catalog.reconciliation.upstream??"unverified"} upstream candidates (overlap: {catalog.reconciliation.matched??"unverified"}). Catalog presence does not establish a released module, workbook match or usable access. <Link href="/knowledge/linkoteq-modules">Module development catalog</Link>.</p></header>{tutorials.length===0?<p>No published tutorials yet.</p>:tutorials.map(t=><article key={t.id} id={t.id} className={styles.tutorialDetail}><h2>{t.title}</h2>{t.videoUrl&&<video controls playsInline preload="metadata" src={t.videoUrl} poster={t.thumbnailUrl||undefined} style={{width:'100%',maxWidth:960,aspectRatio:'16 / 9',background:'#000'}}/>}{t.workbookId&&<><h3>Related engineering resources</h3><p><Link href={workbookPath(t.workbookId)}>Excel workbook: {getWorkbook(t.workbookId)?.title} <ArrowRight size={16} aria-hidden="true"/></Link></p></>}{t.workbookId==='live-loads-on-buried-structures'&&<p><Link href="/knowledge/linkoteq-modules/live-loads-on-buried-structures">Open engineering module (Beta) <ArrowRight size={16} aria-hidden="true"/></Link></p>}{t.articles.length>0&&<section><h3>Related articles</h3>{t.articles.map(a=><p key={a.slug}><Link href={'/blog/'+a.slug}>Read article: {a.title} <ArrowRight size={16} aria-hidden="true"/></Link></p>)}</section>}<h3>Watch on social platforms</h3><ul className={styles.tutorialSocialLinks}>{t.links.map(l=><li key={l.url}><a href={l.url} rel="noopener noreferrer" target="_blank">Watch on {l.platform.charAt(0).toUpperCase()+l.platform.slice(1)} <ArrowUpRight size={16} aria-hidden="true"/></a></li>)}</ul></article>)}</main>;
}
