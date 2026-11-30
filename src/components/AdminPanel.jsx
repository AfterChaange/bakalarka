import { useState, useEffect } from 'react';
import { usersApi } from '../api/usersApi';
import { delegateApi } from '../api/delegateApi';
import PagesAdmin from './PagesAdmin';
import PostsAdmin from './PostsAdmin';
import PageBuilderAdmin from './PageBuilderAdmin';
import OptionsAdmin from './OptionsAdmin';
import MenuBuilderAdmin from './MenuBuilderAdmin';
import CompetitionYearsAdmin from './CompetitionYearsAdmin';
import WidgetsAdmin from './WidgetsAdmin';

export default function AdminPanel() {
    const [activeTab, setActiveTab] = useState('options');
    const [users, setUsers] = useState([]);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [universityFilter, setUniversityFilter] = useState('');
    const [approvalFilter, setApprovalFilter] = useState('');
    const [universityRequests, setUniversityRequests] = useState([]);

    const fetchUsers = () => {
        usersApi.list()
            .then((data) => { setUsers(data); })
            .catch(() => { setError('Failed to load users list.'); });
    };

    useEffect(() => { fetchUsers(); }, []);
    useEffect(() => {
        delegateApi.allUniversityRequests()
            .then(setUniversityRequests)
            .catch(() => setError('Failed to load university assignment requests.'));
    }, []);

    const handleRoleChange = (userId, newRole) => {
        usersApi.updateRole(userId, newRole)
            .then(fetchUsers)
            .catch(() => alert('Failed to change user role.'));
    };

    const handleApprovalChange = (userId, approve) => {
        usersApi.updateApproval(userId, approve)
            .then(fetchUsers)
            .catch(() => alert('Failed to change approval status.'));
    };

    const handleUniversityRequestReview = (requestId, approve) => {
        delegateApi.reviewUniversityRequest(requestId, approve)
            .then((updatedRequest) => {
                setUniversityRequests(current => current.map(request => request.id === updatedRequest.id ? updatedRequest : request));
            })
            .catch(() => setError('Failed to update university assignment request.'));
    };

    const normalizedSearch = search.trim().toLowerCase();
    const filteredUsers = users.filter((u) => {
        const searchableText = `${u.name || ''} ${u.lastName || ''} ${u.email || ''} ${u.university?.name || ''}`.toLowerCase();
        const approvalValue = Boolean(u.approve);
        return (!normalizedSearch || searchableText.includes(normalizedSearch))
            && (!roleFilter || (u.role || 'SOUTEZICI') === roleFilter)
            && (!universityFilter || String(u.university?.id || '') === universityFilter)
            && (!approvalFilter || String(approvalValue) === approvalFilter);
    });

    const universities = [...new Map(
        users.filter((u) => u.university).map((u) => [u.university.id, u.university])
    ).values()].sort((a, b) => a.name.localeCompare(b.name));

    return (
        <div>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '25px', borderBottom: '1px solid #dfe4df', paddingBottom: '10px', flexWrap: 'wrap' }}>
                <button className={`button ${activeTab === 'users' ? 'button-primary' : 'button-outline'}`} onClick={() => setActiveTab('users')}>Users</button>
                <button className={`button ${activeTab === 'pages' ? 'button-primary' : 'button-outline'}`} onClick={() => setActiveTab('pages')}>Pages</button>
                <button className={`button ${activeTab === 'posts' ? 'button-primary' : 'button-outline'}`} onClick={() => setActiveTab('posts')}>Posts</button>
                <button className={`button ${activeTab === 'builder' ? 'button-primary' : 'button-outline'}`} onClick={() => setActiveTab('builder')}>Page Builder</button>
                <button className={`button ${activeTab === 'options' ? 'button-primary' : 'button-outline'}`} onClick={() => setActiveTab('options')}>Options</button>
                <button className={`button ${activeTab === 'widgets' ? 'button-primary' : 'button-outline'}`} onClick={() => setActiveTab('widgets')}>Sponzors</button>
                <button className={`button ${activeTab === 'files' ? 'button-primary' : 'button-outline'}`} onClick={() => setActiveTab('files')}>Files</button>
                <button className={`button ${activeTab === 'menu-builder' ? 'button-primary' : 'button-outline'}`} onClick={() => setActiveTab('menu-builder')}>Menu builder</button>
                <button className={`button ${activeTab === 'competition-years' ? 'button-primary' : 'button-outline'}`} onClick={() => setActiveTab('competition-years')}>Competition years</button>
                <button className={`button ${activeTab === 'social-networks' ? 'button-primary' : 'button-outline'}`} onClick={() => setActiveTab('social-networks')}>Social networks</button>
                <button className={`button ${activeTab === 'custom-style' ? 'button-primary' : 'button-outline'}`} onClick={() => setActiveTab('custom-style')}>Editing of custom style</button>
            </div>

            {activeTab === 'pages' && <PagesAdmin />}
            {activeTab === 'posts' && <PostsAdmin />}
            {activeTab === 'builder' && <PageBuilderAdmin />}
            {activeTab === 'options' && <OptionsAdmin />}
            {activeTab === 'menu-builder' && <MenuBuilderAdmin />}
            {activeTab === 'competition-years' && <CompetitionYearsAdmin />}

            {activeTab === 'widgets' && <WidgetsAdmin />}
            {activeTab === 'files' && <PlaceholderSection title="Files" />}
            {activeTab === 'social-networks' && <PlaceholderSection title="Social networks" />}
            {activeTab === 'custom-style' && <PlaceholderSection title="Custom style editor" />}

            {activeTab === 'users' && (
                <div className="results-card">
                    <div className="results-toolbar">
                        <div>
                            <p className="eyebrow">Access Control</p>
                            <h2>Users and Roles List</h2>
                        </div>
                    </div>
                    {error && <p className="form-message error">{error}</p>}
                    <div className="users-filters">
                        <input
                            type="search"
                            placeholder="Search name, university or email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                            <option value="">All roles</option>
                            <option value="SOUTEZICI">Student</option>
                            <option value="DELEGAT">Delegate</option>
                            <option value="ADMIN">Admin</option>
                            <option value="SUPER_ADMIN">Super Admin</option>
                        </select>
                        <select value={universityFilter} onChange={(e) => setUniversityFilter(e.target.value)}>
                            <option value="">All universities</option>
                            {universities.map((university) => (
                                <option key={university.id} value={university.id}>{university.name}</option>
                            ))}
                        </select>
                        <select value={approvalFilter} onChange={(e) => setApprovalFilter(e.target.value)}>
                            <option value="">All approval statuses</option>
                            <option value="true">Approved</option>
                            <option value="false">Waiting for approval</option>
                        </select>
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead>
                            <tr>
                                <th>Name and Surname</th>
                                <th>E-mail</th>
                                <th>University</th>
                                <th>Role</th>
                                <th>Change Role</th>
                                <th>Approve status</th>
                            </tr>
                            </thead>
                            <tbody>
                            {filteredUsers.map((u) => (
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
                                            <option value="SOUTEZICI">Student</option>
                                            <option value="DELEGAT">Delegate</option>
                                            <option value="ADMIN">Admin</option>
                                            <option value="SUPER_ADMIN">Super Admin</option>
                                        </select>
                                    </td>
                                    <td>
                                        <span style={{ fontWeight: 'bold', color: u.approve ? '#27ae60' : '#e75c38' }}>
                                            {u.approve ? 'Approved' : 'Waiting for approval'}
                                        </span>
                                        {u.role === 'DELEGAT' && (
                                            <button
                                                className="button button-outline"
                                                style={{ marginLeft: '8px', padding: '6px 10px', fontSize: '12px' }}
                                                onClick={() => handleApprovalChange(u.id, !u.approve)}
                                            >
                                                {u.approve ? 'Revoke' : 'Approve'}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                    <h3 style={{ marginTop: '30px' }}>Delegate university assignment requests</h3>
                    {universityRequests.length === 0 ? (
                        <p style={{ color: '#71807e' }}>There are no university assignment requests.</p>
                    ) : (
                        <div className="table-wrap">
                            <table>
                                <thead>
                                <tr><th>Delegate</th><th>University</th><th>Requested</th><th>Status</th><th>Action</th></tr>
                                </thead>
                                <tbody>
                                {universityRequests.map(request => (
                                    <tr key={request.id}>
                                        <td>{request.delegate?.name} {request.delegate?.lastName}<br /><small>{request.delegate?.email}</small></td>
                                        <td>{request.university?.name || '—'}</td>
                                        <td>{request.createdAt ? new Date(request.createdAt).toLocaleDateString() : '—'}</td>
                                        <td>{request.status === 'APPROVED' ? 'Approved' : request.status === 'REJECTED' ? 'Rejected' : 'Waiting for approval'}</td>
                                        <td>
                                            {request.status === 'PENDING' && (
                                                <span style={{ display: 'flex', gap: '6px' }}>
                                                    <button className="button button-primary" style={{ padding: '6px 10px', fontSize: '12px' }} onClick={() => handleUniversityRequestReview(request.id, true)}>Approve</button>
                                                    <button className="button button-outline" style={{ padding: '6px 10px', fontSize: '12px' }} onClick={() => handleUniversityRequestReview(request.id, false)}>Reject</button>
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function PlaceholderSection({ title }) {
    return (
        <div className="results-card" style={{ background: '#fff', padding: '30px', borderRadius: '8px' }}>
            <h2 style={{ color: '#162333', marginBottom: '10px' }}>{title}</h2>
            <p style={{ color: '#71807e' }}>This section is under construction.</p>
        </div>
    );
}