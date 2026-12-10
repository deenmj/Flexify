import { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Send, ArrowLeft, Clock, Edit, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Modal, message, Spin } from 'antd';
import { useAuth } from '../context/AuthContext';
import { settingsApi, contactApi } from '../api';
import SEO from '../components/SEO';
import './StaticPages.css';

export default function Contact() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [successMsg, setSuccessMsg] = useState('');
  const [sendError, setSendError] = useState('');
  const [sending, setSending] = useState(false);
  const [detailsError, setDetailsError] = useState('');
  
  // Dynamic Settings
  const [contactDetails, setContactDetails] = useState({
    email: '', phone: '', address: '', workingHours: ''
  });
  const [loading, setLoading] = useState(true);
  
  // Admin Edit Modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({ ...contactDetails });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchContactDetails();
  }, []);

  const fetchContactDetails = async () => {
    try {
      const data = await settingsApi.getContactDetails();
      if (data) {
        setContactDetails(data);
        setEditForm(data);
      }
    } catch (err) {
      setDetailsError("Contact details could not be loaded. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true); setSuccessMsg(''); setSendError('');
    try {
      const result = await contactApi.send(form);
      setSuccessMsg(result.message);
      setForm({name:'', email:'', subject:'', message:''});
    } catch (err: any) {setSendError(err.message || 'Your message could not be sent. Please try again.');}
    finally {setSending(false);}
  };

  const handleAdminSave = async () => {
    try {
      setSaving(true);
      const updated = await settingsApi.updateContactDetails(editForm);
      setContactDetails(updated);
      setIsEditModalOpen(false);
      message.success("Contact details updated successfully");
    } catch (err: any) {
      message.error(err.message || 'Failed to update contact details');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="static-page marketplace-page">
      <SEO 
        title="Contact Rentify — Rental & Vehicle Sale Support"
        description="Contact Rentify about rentals, vehicle sales, your account, privacy or listing concerns. Send a message or use the support details published by the team."
        canonical="/contact"
        jsonLd={{'@context':'https://schema.org','@type':'ContactPage',name:'Contact Rentify',url:'https://rentify.lk/contact'}}
      />
      <section className="static-hero section-padding">
        <div className="container" style={{ textAlign: 'left' }}>
          <Link to="/" className="premium-back-btn" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}>
            <ArrowLeft size={18} />
            <span>Back to Home</span>
          </Link>
          <h1 style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            Contact & Support
          </h1>
          <p>Questions about listings, your account or the marketplace?</p>
        </div>
      </section>
      <section className="static-content container section-padding">
        <div className="contact-grid">
          <div className="contact-info">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ marginBottom: 0 }}>Get in Touch</h2>
              {user?.role === 'superadmin' && (
                <button 
                  onClick={() => setIsEditModalOpen(true)} 
                  className="btn btn-sm"
                  style={{ background: '#f8fafc', border: '1px solid #cbd5e1', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Edit size={14} /> Edit Details
                </button>
              )}
            </div>
            <p>Include the listing URL or account email relevant to your question. Do not send passwords, sign-in codes or unnecessary personal documents.</p>
            
            {detailsError && <p role="alert">{detailsError}</p>}
            {loading ? (
              <div style={{ padding: '2rem', textAlign: 'center' }}><Spin /></div>
            ) : (
              <div className="contact-details" style={{ marginTop: '2rem' }}>
                {!detailsError && !Object.values(contactDetails).some(Boolean) && <p>Support contact details have not been published yet. Please check back later.</p>}
                {contactDetails.email && (<div className="contact-detail-item">
                  <Mail size={20} className="contact-detail-icon" />
                  <div>
                    <h4>Email</h4>
                    <p>{contactDetails.email}</p>
                  </div>
                </div>)}
                {contactDetails.phone && (<div className="contact-detail-item">
                  <Phone size={20} className="contact-detail-icon" />
                  <div>
                    <h4>Phone</h4>
                    <p>{contactDetails.phone}</p>
                  </div>
                </div>)}
                {contactDetails.address && (<div className="contact-detail-item">
                  <MapPin size={20} className="contact-detail-icon" />
                  <div>
                    <h4>Location</h4>
                    <p>{contactDetails.address}</p>
                  </div>
                </div>)}
                {contactDetails.workingHours && (<div className="contact-detail-item">
                  <Clock size={20} className="contact-detail-icon" />
                  <div>
                    <h4>Working Hours</h4>
                    <p>{contactDetails.workingHours}</p>
                  </div>
                </div>)}
              </div>
            )}
          </div>
          
          <form className="contact-form card" onSubmit={handleSubmit} aria-busy={sending}>
            <h2>Send a Message</h2>
            {sendError && <p role="alert">{sendError}</p>}
            {successMsg && (
              <div role="status" style={{ padding: '12px', background: '#dcfce7', color: '#166534', borderRadius: '8px', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle size={18} /> {successMsg}
              </div>
            )}
            <div className="input-group">
              <label htmlFor="contact-name">Your Name</label>
              <input id="contact-name" maxLength={100} autoComplete="name" disabled={sending} type="text" className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="input-group">
              <label htmlFor="contact-email">Your Email</label>
              <input id="contact-email" maxLength={254} autoComplete="email" disabled={sending} type="email" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="input-group"><label htmlFor="contact-subject">Subject</label>
              <input id="contact-subject" type="text" className="input-field" required maxLength={160} disabled={sending} value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})}/>
            </div>
            <div className="input-group">
              <label htmlFor="contact-message">Message</label>
              <textarea id="contact-message" disabled={sending} minLength={10} maxLength={5000} className="input-field" rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
            </div>
            <button type="submit" disabled={sending} className="btn btn-primary btn-full" style={{ display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center' }}>
              <Send size={16} /> {sending ? 'Sending…' : 'Send Message'}
            </button>
            <p>We use these details to respond to your request. Read the <Link to="/privacy-policy">Privacy Policy</Link>.</p>
          </form>
        </div>
      </section>

      {/* Super Admin Edit Modal */}
      <Modal
        title="Edit Contact Details"
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        onOk={handleAdminSave}
        confirmLoading={saving}
        okText="Save Changes"
        centered
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          <div className="input-group">
            <label>Support Email</label>
            <input 
              type="email" 
              className="input-field" 
              value={editForm.email} 
              onChange={(e) => setEditForm({...editForm, email: e.target.value})} 
            />
          </div>
          <div className="input-group">
            <label>Support Phone</label>
            <input 
              type="text" 
              className="input-field" 
              value={editForm.phone} 
              onChange={(e) => setEditForm({...editForm, phone: e.target.value})} 
            />
          </div>
          <div className="input-group">
            <label>Headquarters Address</label>
            <input 
              type="text" 
              className="input-field" 
              value={editForm.address} 
              onChange={(e) => setEditForm({...editForm, address: e.target.value})} 
            />
          </div>
          <div className="input-group">
            <label>Working Hours</label>
            <input 
              type="text" 
              className="input-field" 
              value={editForm.workingHours} 
              onChange={(e) => setEditForm({...editForm, workingHours: e.target.value})} 
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
