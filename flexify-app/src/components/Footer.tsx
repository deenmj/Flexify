import { Facebook, Instagram, Linkedin, Twitter } from 'lucide-react';
import {useEffect,useState} from 'react';
import {settingsApi,type SocialLinks} from '../api';
import { useIsMobile } from '../hooks/useIsMobile';
import { useAuth } from '../context/AuthContext';
import { Collapse } from 'antd';
import { Link } from 'react-router-dom'; // Assuming Link is from react-router-dom
import RentifyLogo from './RentifyLogo';
import './Footer.css';

export default function Footer() {
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const canListForSale = Boolean(user && (user.hasSalesAccess === true || ['staff', 'subadmin', 'admin', 'superadmin'].includes(user.role)));
  const [social,setSocial]=useState<SocialLinks>({facebook:'',instagram:'',x:'',linkedin:''});
  useEffect(()=>{settingsApi.getSocialLinks().then(setSocial).catch(()=>{});},[]);
  const socialItems=[{key:'facebook',label:'Facebook',Icon:Facebook},{key:'instagram',label:'Instagram',Icon:Instagram},{key:'x',label:'X / Twitter',Icon:Twitter},{key:'linkedin',label:'LinkedIn',Icon:Linkedin}] as const;

  const sections = [
    {
      title: "Quick Links",
      content: (
        <ul className="footer-links">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/explore">Rent a Vehicle</Link></li>
          <li><Link to="/buy">Buy a Vehicle</Link></li>
          <li><Link to="/list-vehicle">List for Rent</Link></li>
          {canListForSale && <li><Link to="/dashboard?tab=sales&openAdd=true">List for Sale</Link></li>}
          <li><Link to="/about">About Us</Link></li>
        </ul>
      )
    },
    {
      title: "Support",
      content: (
        <ul className="footer-links">
          <li><Link to="/help">Help Center</Link></li>
          <li><Link to="/guides">Guides</Link></li>
          <li><Link to="/how-it-works">How It Works</Link></li>
          <li><Link to="/faq">FAQ</Link></li>
          <li><Link to="/contact">Contact Us</Link></li>
        </ul>
      )
    },
    {
      title: "Legal",
      content: (
        <ul className="footer-links">
          <li><Link to="/privacy-policy">Privacy Policy</Link></li>
          <li><Link to="/terms-and-conditions">Terms and Conditions</Link></li>
          <li><Link to="/privacy-policy#cookies">Cookies & Browser Storage</Link></li>
        </ul>
      )
    }
  ];

  return (
    <footer className="footer">
      <div className="footer-main container section-padding">
        <div className="footer-grid">
          <div className="footer-brand">
            <h2 className="footer-logo" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><RentifyLogo style={{ height: "48px" }} /> Rentify</h2>
            <p className="footer-desc">
              A free Sri Lankan vehicle marketplace where people can rent vehicles and buy or sell vehicles.
            </p>
            <div className="footer-socials">
              {socialItems.map(({key,label,Icon})=>social[key] && <a key={key} href={social[key]} aria-label={label} target="_blank" rel="noopener noreferrer" className="social-icon"><Icon size={16}/></a>)}
            </div>
          </div>

          {!isMobile ? (
            <>
              {sections.map((section) => (
                <div key={section.title} className="footer-links-group">
                  <h3 className="footer-heading">{section.title}</h3>
                  {section.content}
                </div>
              ))}
            </>
          ) : (
            <div className="footer-mobile-collapse">
              <Collapse ghost expandIconPosition="end">
                {sections.map((section) => (
                  <Collapse.Panel header={section.title} key={section.title}>
                    {section.content}
                  </Collapse.Panel>
                ))}
              </Collapse>
            </div>
          )}
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
          <p>© {new Date().getFullYear()} Rentify. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
