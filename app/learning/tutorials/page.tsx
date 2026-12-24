import Link from 'next/link';
import {learningRobots} from '@/lib/learning/seo';
import type {Metadata} from 'next';
import {publishedTutorials} from '@/lib/workbooks/tutorials';
import {getWorkbook,workbookPath} from '@/lib/workbooks/catalog';
import styles from '../learning.module.css';
export const dynamic='force-dynamic';
export const metadata:Metadata={robots:learningRobots(),title:'Linkoteq Tutorials | Structural Engineering Excel Videos',description:'Explore published Linkoteq engineering workbook video tutorials and their corresponding calculation resources.',alternates:{canonical:'https://www.linkoteq.com/learning/tutorials'}};
export default async function TutorialsPage(){
 const tutorials=await publishedTutorials();
 return <main className={styles.page}><nav><Link href="/learning">Resources &amp; eLearning</Link></nav><header className={styles.hero}><h1>Linkoteq Tutorials</h1><p>Short engineering workbook tutorials and related calculation resources.</p></header>{tutorials.length===0?<p>No published tutorials yet.</p>:tutorials.map(t=><article key={t.id} id={t.id} className={styles.detail}><h2>{t.title}</h2>{t.videoUrl&&<video controls playsInline preload="metadata" src={t.videoUrl} poster={t.thumbnailUrl||undefined} style={{width:'100%',maxWidth:960,aspectRatio:'16 / 9',background:'#000'}}/>}<p><Link href={workbookPath(t.workbookId)}>{getWorkbook(t.workbookId)?.title}</Link></p>{t.workbookId==='live-loads-on-buried-structures'&&<p><Link href="/knowledge/linkoteq-modules/live-loads-on-buried-structures">Related engineering module (Beta)</Link></p>}{t.articles.length>0&&<section><h3>Related articles</h3>{t.articles.map(a=><p key={a.slug}><Link href={'/blog/'+a.slug}>{a.title}</Link></p>)}</section>}<ul>{t.links.map(l=><li key={l.url}><a href={l.url} rel="noopener noreferrer" target="_blank">Watch on {l.platform}</a></li>)}</ul></article>)}</main>;
}
