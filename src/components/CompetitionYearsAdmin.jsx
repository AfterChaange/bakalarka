import { useState, useEffect } from 'react';
import { competitionYearsApi } from '../api/competitionYearsApi';

export default function CompetitionYearsAdmin() {
    const [years, setYears] = useState([]);
    const emptyForm = { yearNumber: '', calendarYear: '', delegatesDeadline: '', participantsDeadline: '' };
    const [form, setForm] = useState(emptyForm);

    useEffect(() => { fetchYears(); }, []);

    const fetchYears = () => competitionYearsApi.list().then(setYears);

    const handleSubmit = (e) => {
        e.preventDefault();
        competitionYearsApi.create({ ...form, yearNumber: Number(form.yearNumber), calendarYear: Number(form.calendarYear) }).then(() => {
            setForm({ yearNumber: '', calendarYear: '', delegatesDeadline: '', participantsDeadline: '' });
            fetchYears();
        });
    };

    const activateYear = (id) => {
        competitionYearsApi.activate(id).then(fetchYears);
    };

    const deleteYear = (id) => {
        if (window.confirm('Delete this competition year?')) {
            competitionYearsApi.remove(id).then(fetchYears);
        }
    };

    return (
        <div className="results-card" style={{ padding: '30px', background: '#fff', borderRadius: '8px' }}>
            <h2>Competition Years Management</h2>
            <div className="table-wrap" style={{ marginTop: '20px' }}>
                <table>
                    <thead>
                    <tr>
                        <th>Edition</th>
                        <th>Calendar year</th>
                        <th>Delegate deadline</th>
                        <th>Participant deadline</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {years.map(y => (
                        <tr key={y.id}>
                            <td><strong>{y.yearNumber}th</strong></td>
                            <td>{y.calendarYear}</td>
                            <td>{y.delegatesDeadline || '—'}</td>
                            <td>{y.participantsDeadline || '—'}</td>
                            <td>
                                {y.active ? (
                                    <span style={{ color: '#27ae60', fontWeight: 'bold' }}>● Active</span>
                                ) : (
                                    <button className="button button-outline" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => activateYear(y.id)}>Activate</button>
                                )}
                            </td>
                            <td><button onClick={() => deleteYear(y.id)} style={{ color: '#e74c3c', background: 'none', border: 'none', cursor: 'pointer' }}>Delete</button></td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginTop: '30px' }}>
                <label>Edition number: <input type="number" value={form.yearNumber} onChange={e => setForm({ ...form, yearNumber: e.target.value })} required /></label>
                <label>Calendar year: <input type="number" value={form.calendarYear} onChange={e => setForm({ ...form, calendarYear: e.target.value })} required /></label>
                <label>Delegate deadline: <input type="date" value={form.delegatesDeadline} onChange={e => setForm({ ...form, delegatesDeadline: e.target.value })} /></label>
                <label>Participant deadline: <input type="date" value={form.participantsDeadline} onChange={e => setForm({ ...form, participantsDeadline: e.target.value })} /></label>
                <button className="button button-primary" type="submit" style={{ gridColumn: 'span 2' }}>Add Competition Year</button>
            </form>
        </div>
    );
}