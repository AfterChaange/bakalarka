import { useState, useEffect } from 'react';
import axios from 'axios';
import PagesAdmin from './PagesAdmin';
import PostsAdmin from './PostsAdmin';
import PageBuilderAdmin from './PageBuilderAdmin';

export default function AdminPanel() {
    const [activeTab, setActiveTab] = useState('users'); // 'users', 'pages', 'posts', 'builder'
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchUsers = () => {
        setLoading(true);
        axios.get('http://localhost:8080/api/users')
            .then((res) => { setUsers(res.data); setLoading(false); })
            .catch(() => { setError('Failed to load users list.'); setLoading(false); });
    };

    useEffect(() => { fetchUsers(); }, []);

    const handleRoleChange = (userId, newRole) => {
        axios.put(`http://localhost:8080/api/users/${userId}/role`, { role: newRole })
            .then(fetchUsers)
            .catch(() => alert('Failed to change user role.'));
    };

    return (
        <div>
            {/* Submenu for Admin Sections */}
            <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', borderBottom: '1px solid #dfe4df', paddingBottom: '10px', flexWrap: 'wrap' }}>
                <button className={`button ${activeTab === 'users' ? 'button-primary' : 'button-outline'}`} onClick={() => setActiveTab('users')}>Users Management</button>
                <button className={`button ${activeTab === 'pages' ? 'button-primary' : 'button-outline'}`} onClick={() => setActiveTab('pages')}>Pages</button>
                <button className={`button ${activeTab === 'posts' ? 'button-primary' : 'button-outline'}`} onClick={() => setActiveTab('posts')}>Posts & News</button>
                <button className={`button ${activeTab === 'builder' ? 'button-primary' : 'button-outline'}`} onClick={() => setActiveTab('builder')}>Page Builder</button>
            </div>

            {/* Active Tab Content */}
            {activeTab === 'pages' && <PagesAdmin />}
            {activeTab === 'posts' && <PostsAdmin />}
            {activeTab === 'builder' && <PageBuilderAdmin />}
            {activeTab === 'users' && (
                <div className="results-card">
                    <div className="results-toolbar">
                        <div>
                            <p className="eyebrow">Access Control</p>
                            <h2>Users and Roles List</h2>
                        </div>
                    </div>
                    {error && <p className="form-message error">{error}</p>}
                    <div className="table-wrap">
                        <table>
                            <thead>
                            <tr>
                                <th>Name and Surname</th>
                                <th>E-mail</th>
                                <th>University</th>
                                <th>Role</th>
                                <th>Change Role</th>
                            </tr>
                            </thead>
                            <tbody>
                            {users.map((u) => (
                                <tr key={u.id}>
                                    <td><strong>{u.name} {u.lastName}</strong></td>
                                    <td>{u.email}</td>
                                    <td>{u.university?.name || '—'}</td>
                                    <td><span style={{ fontWeight: 'bold', color: '#e75c38' }}>{u.role || 'SOUTEZICI'}</span></td>
                                    <td>
                                        <select
                                            defaultValue={u.role || 'SOUTEZICI'}
                                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                                            style={{ padding: '6px', borderRadius: '4px', border: '1px solid #dbe2dd', background: '#fbfcfb' }}
                                        >
                                            <option value="SOUTEZICI">Contestant</option>
                                            <option value="DELEGAT">Delegate</option>
                                            <option value="ADMIN">Admin</option>
                                            <option value="SUPER_ADMIN">Super Admin</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}