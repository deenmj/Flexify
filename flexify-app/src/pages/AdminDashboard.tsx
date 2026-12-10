import { useEffect, useState } from 'react';
import { Button, Card, Table, Tag, message } from 'antd';
import { adminApi, salesApi, type User, type Vehicle } from '../api';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { logout } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [sales, setSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const load = async () => { try { setLoading(true); const [u, v, s] = await Promise.all([adminApi.getAllUsers(), adminApi.getAllVehicles(), salesApi.getStaffActiveSales()]); setUsers(u); setVehicles(v); setSales(s); } catch (error: any) { message.error(error.message || 'Could not load administration data'); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  const toggleUser = async (user: User) => { try { await adminApi.updateUserStatus(user.id || user._id || '', user.status === 'blocked' ? 'active' : 'blocked'); message.success('Account updated'); load(); } catch (error: any) { message.error(error.message); } };
  const removeRental = async (id: string) => { try { await adminApi.deleteVehicle(id); message.success('Rental listing removed'); load(); } catch (error: any) { message.error(error.message); } };
  const removeSale = async (id: string) => { try { await salesApi.deleteVehicleSale(id); message.success('Sale listing removed'); load(); } catch (error: any) { message.error(error.message); } };
  return <main style={{ padding: 24, maxWidth: 1400, margin: '0 auto' }}><header style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'center', marginBottom: 24 }}><div><h1>Admin dashboard</h1><p>Manage user accounts, rental listings, and sale listings.</p></div><Button onClick={logout}>Log out</Button></header>
    <Card title="Users" style={{ marginBottom: 20 }}><Table loading={loading} rowKey={(row) => row.id || row._id || row.email} dataSource={users} pagination={{ pageSize: 8 }} columns={[{ title: 'Name', dataIndex: 'name' }, { title: 'Email', dataIndex: 'email' }, { title: 'Role', dataIndex: 'role' }, { title: 'Status', render: (_, user) => <Tag color={user.status === 'blocked' ? 'red' : 'green'}>{user.status || 'active'}</Tag> }, { title: 'Action', render: (_, user) => <Button onClick={() => toggleUser(user)}>{user.status === 'blocked' ? 'Unblock' : 'Block'}</Button> }]} /></Card>
    <Card title="Rental listings" style={{ marginBottom: 20 }}><Table loading={loading} rowKey="_id" dataSource={vehicles} pagination={{ pageSize: 8 }} columns={[{ title: 'Vehicle', render: (_, v) => `${v.make} ${v.model}` }, { title: 'Title', dataIndex: 'title' }, { title: 'Status', dataIndex: 'status' }, { title: 'Action', render: (_, v) => <Button danger onClick={() => removeRental(v._id)}>Remove</Button> }]} /></Card>
    <Card title="Vehicle sale listings"><Table loading={loading} rowKey="_id" dataSource={sales} pagination={{ pageSize: 8 }} columns={[{ title: 'Vehicle', render: (_, sale) => `${sale.make} ${sale.model}` }, { title: 'Price', render: (_, sale) => `LKR ${Number(sale.askingPrice || 0).toLocaleString()}` }, { title: 'Status', dataIndex: 'status' }, { title: 'Action', render: (_, sale) => <Button danger onClick={() => removeSale(sale._id)}>Remove</Button> }]} /></Card>
  </main>;
}
