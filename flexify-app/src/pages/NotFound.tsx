import { Button, Result } from 'antd';
import SEO from '../components/SEO';
import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', padding: '24px', flexDirection:'column' }}>
      <SEO title="Page Not Found | Rentify" description="This page is unavailable. Return to Rentify to browse rental and vehicle-sale listings." noindex/>
      <h1>Page Not Found</h1>
      <Result
        status="404"
        title="404"
        subTitle="Sorry, the page you visited does not exist."
        extra={<Button type="primary" size="large" onClick={() => navigate('/')}>Back Home</Button>}
      />
    </div>
  );
}
