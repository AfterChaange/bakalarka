import { useEffect, useState } from 'react';
import axios from 'axios';

export default function ResultList() {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({ score: '', category: '' });
    const [error, setError] = useState('');

    const fetchResults = () => {
        setLoading(true);
        axios.get('http://localhost:8080/api/results')
            .then((response) => setResults(response.data))
            .catch(() => setError('Failed to load results.'))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchResults();
    }, []);

    const save = (id) => axios.put(`http://localhost:8080/api/results/${id}`, { score: Number(editForm.score), category: editForm.category })
        .then(() => { setEditingId(null); fetchResults(); })
        .catch(() => setError('Failed to save changes.'));

    const upload = (event) => {
        const file = event.target.files[0];
        if (!file) return;
        const data = new FormData();
        data.append('file', file);
        axios.post('http://localhost:8080/api/results/import/excel', data, { headers: { 'Content-Type': 'multipart/form-data' } })
            .then(fetchResults)
            .catch(() => setError('Excel import failed.'));
    };

    if (loading) return <p className="loading-state">Loading results...</p>;

    // Fixed sorting by score descending
    const sortedResults = [...results].sort((a, b) => b.score - a.score);

    return <div className="results-card">
        <div className="results-toolbar"><div><p className="eyebrow">Leaderboard</p><h2>Participant Rankings</h2></div><div className="toolbar-actions"><a className="button button-outline" href="http://localhost:8080/api/results/export/excel">↓ Excel</a><label className="button button-outline">↑ Import<input type="file" accept=".xlsx,.xls" onChange={upload} hidden /></label></div></div>
        {error && <p className="form-message error">{error}</p>}
        <div className="table-wrap"><table><thead><tr><th>#</th><th>Participant</th><th>University</th><th>Category</th><th>Score</th><th>Actions</th></tr></thead><tbody>{sortedResults.map((res, index) => {
            const editing = editingId === res.id;
            return <tr key={res.id}><td><strong className={index < 3 ? 'medal' : ''}>{String(index + 1).padStart(2, '0')}</strong></td><td>{res.user?.name} {res.user?.lastName}</td><td>{res.user?.university?.name || '—'}</td><td>{editing ? <input value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })} /> : res.category}</td><td>{editing ? <input type="number" value={editForm.score} onChange={(e) => setEditForm({ ...editForm, score: e.target.value })} /> : <strong>{res.score}</strong>}</td><td>{editing ? <button className="table-action" onClick={() => save(res.id)}>Save</button> : <button className="table-action" onClick={() => { setEditingId(res.id); setEditForm({ score: res.score, category: res.category }); }}>Edit</button>}</td></tr>;
        })}</tbody></table></div>
    </div>;
}