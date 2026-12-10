import {useEffect,useState} from 'react';
import {settingsApi,type SocialLinks} from '../api';

const empty:SocialLinks={facebook:'',instagram:'',x:'',linkedin:''};
const fields=[['facebook','Facebook'],['instagram','Instagram'],['x','X / Twitter'],['linkedin','LinkedIn']] as const;
export default function SocialLinksSettings(){
  const [values,setValues]=useState(empty),[loading,setLoading]=useState(true),[saving,setSaving]=useState(false);
  const [error,setError]=useState(''),[status,setStatus]=useState('');
  useEffect(()=>{
    settingsApi.getSocialLinks().then(setValues).catch(()=>setError('Could not load social links. Reload before editing.')).finally(()=>setLoading(false));
  },[]);
  const save=async(event:React.FormEvent)=>{
    event.preventDefault();setSaving(true);setError('');setStatus('');
    try {setValues(await settingsApi.updateSocialLinks(values));setStatus('Social links saved. Empty links are hidden from the footer.');}
    catch(err:any){setError(err.message||'Could not save social links');}finally{setSaving(false);}
  };
  return <section aria-labelledby="social-settings-heading" style={{margin:'2rem 0',padding:'1.5rem',background:'white',border:'1px solid #e2e8f0',borderRadius:12}}>
    <h2 id="social-settings-heading">Social Media Links</h2>
    <p>Enter your official profile URLs. Leave unavailable profiles empty; they will not appear in the footer.</p>
    {error&&<p role="alert">{error}</p>}{status&&<p role="status">{status}</p>}
    {loading?<p>Loading social links…</p>:<form onSubmit={save}>
      <fieldset disabled={saving||!!error&&error.startsWith('Could not load')} style={{border:0,padding:0,display:'grid',gap:'1rem'}}>
        {fields.map(([key,label])=><div className="input-group" key={key}>
          <label htmlFor={'social-'+key}>{label}</label>
          <input id={'social-'+key} type="url" maxLength={2048} className="input-field" value={values[key]}
            placeholder="Full HTTPS profile URL, or leave blank" onChange={event=>setValues({...values,[key]:event.target.value})}/>
        </div>)}
        <button className="btn btn-primary" type="submit">{saving?'Saving…':'Save Social Links'}</button>
      </fieldset>
    </form>}
  </section>;
}
