import {Link,useParams} from 'react-router-dom';
import SEO from '../components/SEO';
import NotFound from './NotFound';
import {guides,guideUpdated,guideWordCount} from '../data/guides';
import {useSectionAnchor} from '../hooks/useSectionAnchor';
import './StaticPages.css';
export default function GuideDetail(){
  const {slug}=useParams();
  const guide=guides.find(item=>item.slug===slug);
  useSectionAnchor();
  if(!guide) return <><SEO title="Guide Not Found | Rentify" description="This guide is unavailable. Browse Rentify’s rental, buying and selling guides." noindex/><NotFound/></>;
  return <div className="static-page marketplace-page">
    <SEO title={guide.title+' | Rentify'} description={guide.description} canonical={'/guides/'+guide.slug} ogType="article"
      jsonLd={{'@context':'https://schema.org','@type':'Article',headline:guide.title,description:guide.description,dateModified:guideUpdated,
        mainEntityOfPage:'https://rentify.lk/guides/'+guide.slug,publisher:{'@type':'Organization',name:'Rentify',url:'https://rentify.lk'}}}/>
    <article className="static-content container policy-content guide-article">
      <nav aria-label="Breadcrumb"><Link to="/home">Home</Link> / <Link to="/guides">Guides</Link> / {guide.category}</nav>
      <h1>{guide.title}</h1>
      <p>{guide.category} · {Math.max(1,Math.ceil(guideWordCount(guide)/200))} min read · Updated <time dateTime={guideUpdated}>10 December 2026</time></p>
      <p>{guide.intro}</p>
      {guide.sections.map((section,index)=><section key={section.title} id={'section-'+(index+1)}>
        <h2>{section.title}</h2>{section.paragraphs.map(paragraph=><p key={paragraph}>{paragraph}</p>)}
        {section.table&&<div className="guide-table-wrap"><table><caption>{section.title}</caption>
          <thead><tr>{section.table.headers.map(header=><th scope="col" key={header}>{header}</th>)}</tr></thead>
          <tbody>{section.table.rows.map(row=><tr key={row[0]}>{row.map((cell,i)=>i===0?<th scope="row" key={i}>{cell}</th>:<td key={i}>{cell}</td>)}</tr>)}</tbody>
        </table></div>}
      </section>)}
      <section><h2>Checklist to Keep</h2><ul>{guide.checklist.map(item=><li key={item}>{item}</li>)}</ul><Link to={guide.href}>{guide.action}</Link></section>
      {guide.source&&<p>Official reference: <a href={guide.source.url} rel="noreferrer">{guide.source.label}</a>. Check the current requirements for your circumstances.</p>}
      <aside aria-label="Related guides"><h2>Related Guides</h2><ul>{guide.related.map(item=>guides.find(g=>g.slug===item)).filter(Boolean).map(item=><li key={item!.slug}><Link to={'/guides/'+item!.slug}>{item!.title}</Link></li>)}</ul></aside>
      <p>For marketplace rules, see <Link to="/terms-and-conditions">Terms and Conditions</Link>. For platform questions, visit <Link to="/contact">Contact</Link>.</p>
    </article>
  </div>;
}
