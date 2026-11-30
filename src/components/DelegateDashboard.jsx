import { useMemo, useState } from 'react';
import { useDelegateDashboard } from '../hooks/useDelegateDashboard';

export default function DelegateDashboard({ currentUserId }) {
    const [message, setMessage] = useState('');
    const {
        participants,
        availableUsers,
        universities,
        allUniversities,
        universityRequests,
        error,
        pendingId,
        assign,
        reject,
        requestUniversity,
    } = useDelegateDashboard(currentUserId);
    const [selectedUniversityId, setSelectedUniversityId] = useState('');

    const requestedUniversityIds = useMemo(
        () => new Set(universityRequests.filter(request => request.status === 'PENDING').map(request => request.university?.id)),
        [universityRequests],
    );
    const requestedUniversities = useMemo(
        () => allUniversities.filter(university => !universities.some(managed => managed.id === university.id)
            && !requestedUniversityIds.has(university.id)),
        [allUniversities, universities, requestedUniversityIds],
    );

    const handleAssign = (participantId) => {
        setMessage('');
        assign(participantId)
            .then(() => setMessage('Participant approved and assigned successfully.'))
            .catch(() => {});
    };

    const handleReject = (participantId) => {
        setMessage('');
        reject(participantId)
            .then(() => setMessage('Participant removed from the roster.'))
            .catch(() => {});
    };

    const handleUniversityRequest = (event) => {
        event.preventDefault();
        if (!selectedUniversityId) return;
        setMessage('');
        requestUniversity(Number(selectedUniversityId))
            .then(() => {
                setSelectedUniversityId('');
                setMessage('University assignment request was sent to an administrator.');
            })
            .catch(() => {});
    };

    return (
        <div className="results-card" style={{ padding: '30px', background: '#fff', borderRadius: '8px' }}>
            <h2>Delegate Dashboard - University management</h2>
            {message && <p className="form-message success" style={{ margin: '15px 0' }}>{message}</p>}
            {error && <p className="form-message error" style={{ margin: '15px 0' }}>{error}</p>}

            <h3 style={{ marginTop: '25px' }}>1. Managed universities</h3>
            {universities.length === 0 ? (
                <p style={{ color: '#71807e', margin: '10px 0' }}>You do not manage any universities yet.</p>
            ) : (
                <div className="table-wrap" style={{ marginTop: '15px' }}>
                    <table>
                        <thead><tr><th>University</th><th>City</th><th>Country</th></tr></thead>
                        <tbody>{universities.map(university => (
                            <tr key={university.id}>
                                <td><strong>{university.name}</strong></td>
                                <td>{university.city || '—'}</td>
                                <td>{university.country || '—'}</td>
                            </tr>
                        ))}</tbody>
                    </table>
                </div>
            )}

            <h3 style={{ marginTop: '30px' }}>2. Request another university</h3>
            <form onSubmit={handleUniversityRequest} style={{ display: 'flex', gap: '10px', alignItems: 'end', flexWrap: 'wrap', marginTop: '15px' }}>
                <label style={{ flex: '1 1 280px' }}>
                    University
                    <select value={selectedUniversityId} onChange={event => setSelectedUniversityId(event.target.value)} required>
                        <option value="">Select a university</option>
                        {requestedUniversities.map(university => (
                            <option key={university.id} value={university.id}>{university.name}</option>
                        ))}
                    </select>
                </label>
                <button className="button button-primary" type="submit" disabled={!selectedUniversityId || pendingId?.toString().startsWith('university-')}>
                    Send request
                </button>
            </form>
            {universityRequests.length > 0 && (
                <div className="table-wrap" style={{ marginTop: '15px' }}>
                    <table>
                        <thead><tr><th>Requested university</th><th>Status</th></tr></thead>
                        <tbody>{universityRequests.map(request => (
                            <tr key={request.id}>
                                <td>{request.university?.name || '—'}</td>
                                <td>{request.status === 'APPROVED' ? 'Approved' : request.status === 'REJECTED' ? 'Rejected' : 'Waiting for approval'}</td>
                            </tr>
                        ))}</tbody>
                    </table>
                </div>
            )}

            <h3 style={{ marginTop: '30px' }}>3. Student requests awaiting approval</h3>
            {availableUsers.length === 0 ? (
                <p style={{ color: '#71807e', margin: '10px 0' }}>There are no new requests from students at your university.</p>
            ) : (
                <div className="table-wrap" style={{ marginTop: '15px', marginBottom: '30px' }}>
                    <table>
                        <thead>
                        <tr>
                            <th>Name</th>
                            <th>E-mail</th>
                            <th>Akce</th>
                        </tr>
                        </thead>
                        <tbody>
                        {availableUsers.map(u => (
                            <tr key={u.id}>
                                <td><strong>{u.name} {u.lastName}</strong></td>
                                <td>{u.email}</td>
                                <td style={{ display: 'flex', gap: '8px' }}>
                                    <button
                                        className="button button-primary"
                                        style={{ padding: '6px 12px', fontSize: '13px', background: '#27ae60' }}
                                        disabled={pendingId === u.id}
                                        onClick={() => handleAssign(u.id)}
                                    >
                                        Approve
                                    </button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}

            <h3 style={{ marginTop: '30px' }}>4. Approved participant roster</h3>
            {participants.length === 0 ? (
                <p style={{ color: '#71807e', margin: '10px 0' }}>You have not approved any participants yet.</p>
            ) : (
                <div className="table-wrap" style={{ marginTop: '15px' }}>
                    <table>
                        <thead>
                        <tr>
                            <th>Name</th>
                            <th>E-mail</th>
                            <th>Akce</th>
                        </tr>
                        </thead>
                        <tbody>
                        {participants.map(p => (
                            <tr key={p.id}>
                                <td><strong>{p.name} {p.lastName}</strong></td>
                                <td>{p.email}</td>
                                <td>
                                    <button
                                        className="button"
                                        style={{ padding: '6px 12px', fontSize: '13px', background: '#e74c3c', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                        disabled={pendingId === p.id}
                                        onClick={() => handleReject(p.id)}
                                    >
                                        Remove
                                    </button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}