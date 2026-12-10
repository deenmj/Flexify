import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, Card, Modal, Table, message } from 'antd';
import { Car, Tag } from 'lucide-react';
import { vehicleApi, salesApi, type Vehicle } from '../api';
import AddVehicleSale from '../components/AddVehicleSale';
import SEO from '../components/SEO';

export default function Dashboard() {
  const [searchParams] = useSearchParams(); const [rentals, setRentals] = useState<Vehicle[]>([]); const [sales, setSales] = useState<any[]>([]); const [loading, setLoading] = useState(true); const [showSaleForm, setShowSaleForm] = useState(searchParams.get('openAdd') === 'true'); const [editingSale, setEditingSale] = useState<any>(null);
  const load = async () => { try { setLoading(true); const [r, s] = await Promise.all([vehicleApi.getMy().catch(() => []), salesApi.getStaffActiveSales().catch(() => [])]); setRentals(r); setSales(s); } catch (error: any) { message.error(error.message || 'Could not load your listings'); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  const removeSale = async (id: string) => { try { await salesApi.deleteVehicleSale(id); message.success('Sale listing deleted'); load(); } catch (error: any) { message.error(error.message); } };
  return <main className="container" style={{ padding: '2rem 1rem 4rem' }}><SEO title="My Listings" description="Manage your Rentify rental and vehicle sale listings." canonical="/dashboard" noindex /><header style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}><div><h1>My Listings</h1><p>Manage your rental and vehicle sale listings.</p></div><div style={{ display: 'flex', gap: 10 }}><Link className="btn btn-primary" to="/list-vehicle"><Car size={18} /> List for Rent</Link><Button type="primary" onClick={() => { setEditingSale(null); setShowSaleForm(true); }}><Tag size={18} /> List for Sale</Button></div></header>
    <Card title="Rental listings" style={{ marginTop: 24 }}><Table loading={loading} rowKey="_id" dataSource={rentals} pagination={false} columns={[{ title: 'Listing', dataIndex: 'title' }, { title: 'Vehicle', render: (_, v) => `${v.make} ${v.model}` }, { title: 'Status', dataIndex: 'status' }, { title: 'Action', render: (_, v) => <Link to={`/dashboard/vehicle/${v._id}`}>Manage</Link> }]} /></Card>
    <Card title="Vehicle sale listings" style={{ marginTop: 24 }}><Table loading={loading} rowKey="_id" dataSource={sales} pagination={false} columns={[{ title: 'Listing', dataIndex: 'title' }, { title: 'Vehicle', render: (_, v) => `${v.make} ${v.model}` }, { title: 'Price', render: (_, v) => `LKR ${Number(v.askingPrice || 0).toLocaleString()}` }, { title: 'Action', render: (_, v) => <><Button type="link" onClick={() => { setEditingSale(v); setShowSaleForm(true); }}>Edit</Button><Button danger type="link" onClick={() => removeSale(v._id)}>Delete</Button></> }]} /></Card>
    <Modal open={showSaleForm} onCancel={() => setShowSaleForm(false)} footer={null} width={900} destroyOnClose><AddVehicleSale initialData={editingSale} onSuccess={() => { setShowSaleForm(false); load(); }} /></Modal>
  </main>;
}
