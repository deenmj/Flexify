import { useEffect, useState } from 'react';
import { Button, Card, Table, message } from 'antd';
import { subadminApi, salesApi, type Vehicle } from '../api';
import { useAuth } from '../context/AuthContext';

export default function StaffDashboard() {
  const { logout } = useAuth(); const [pending, setPending] = useState<Vehicle[]>([]); const [sales, setSales] = useState<any[]>([]); const [loading, setLoading] = useState(true);
  const load = async () => { try { setLoading(true); const [vehicles, listings] = await Promise.all([subadminApi.getPendingVehicles(), salesApi.getStaffActiveSales()]); setPending(vehicles); setSales(listings); } catch (error: any) { message.error(error.message || 'Could not load staff data'); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  const approve = async (id: string) => { try { await subadminApi.approveVehicle(id); message.success('Rental listing approved'); load(); } catch (error: any) { message.error(error.message); } };
  const removeSale = async (id: string) => { try { await salesApi.deleteVehicleSale(id); message.success('Sale listing removed'); load(); } catch (error: any) { message.error(error.message); } };
  return <main style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}><header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div><h1>Staff dashboard</h1><p>Review rental listings and manage sale listings.</p></div><Button onClick={logout}>Log out</Button></header><Card title="Rental listings awaiting review" style={{ marginTop: 20, marginBottom: 20 }}><Table loading={loading} rowKey="_id" dataSource={pending} columns={[{ title: 'Listing', dataIndex: 'title' }, { title: 'Vehicle', render: (_, v) => `${v.make} ${v.model}` }, { title: 'Action', render: (_, v) => <Button type="primary" onClick={() => approve(v._id)}>Approve</Button> }]} /></Card><Card title="Vehicle sale listings"><Table loading={loading} rowKey="_id" dataSource={sales} columns={[{ title: 'Listing', dataIndex: 'title' }, { title: 'Vehicle', render: (_, sale) => `${sale.make} ${sale.model}` }, { title: 'Action', render: (_, sale) => <Button danger onClick={() => removeSale(sale._id)}>Remove</Button> }]} /></Card></main>;
}
