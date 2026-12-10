import {useLocation} from 'react-router-dom';
import SEO from './SEO';
import {isPrivatePath} from '../utils/seoPolicy.mjs';
export default function RouteSEO(){
  const {pathname}=useLocation();
  // These pages already render their own SEO. React 19 hoists each instance.
  const hasPageSEO=['auth','dashboard','list-vehicle'].includes(pathname.toLowerCase().split('/')[1]);
  return isPrivatePath(pathname)&&!hasPageSEO?<SEO title="Account & Management | Rentify" description="Private account, sign-in and marketplace management pages." noindex/>:null;
}
