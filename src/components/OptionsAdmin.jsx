import { useState, useEffect } from 'react';
import { optionsApi } from '../api/optionsApi';

export default function OptionsAdmin() {
    const [options, setOptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editValue, setEditValue] = useState('');

    const fetchOptions = () => {
        setLoading(true);
        optionsApi.list()
            .then((data) => {
                setOptions(data.filter(option => option.key !== 'SPONSORS_INITIALIZED'));
                setLoading(false);
            })
            .catch(() => {
                setError('Failed to load options.');
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchOptions();
    }, []);

    const handleSave = (id) => {
        optionsApi.update(id, editValue)
            .then(() => {
                setEditingId(null);
                fetchOptions();
            })
            .catch(() => alert('Failed to update option.'));
    };

    const handleToggle = (id, currentValue) => {
        const newValue = currentValue === 'true' ? 'false' : 'true';
        optionsApi.update(id, newValue)
            .then(() => fetchOptions())
            .catch(() => alert('Failed to toggle option.'));
    };

    if (loading) return <p style={{ padding: '20px' }}>Loading options...</p>;
    if (error) return <p className="form-message error">{error}</p>;

    return (
        <div className="results-card" style={{ background: '#fff', padding: '20px', borderRadius: '8px' }}>
            <div className="results-toolbar" style={{ marginBottom: '15px' }}>
                <div>
                    <p className="eyebrow" style={{ color: '#e75c38', fontWeight: '700', fontSize: '0.75rem' }}>System Settings</p>
                    <h2 style={{ color: '#162333', fontSize: '1.5rem', margin: '4px 0 0' }}>Options</h2>
                </div>
            </div>

            <div className="table-wrap" style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                    <tr style={{ borderBottom: '1px solid #dbe2dd', textAlign: 'left', background: '#f8f9fa' }}>
                        <th style={{ padding: '12px 10px', width: '60px' }}>#</th>
                        <th style={{ padding: '12px 10px' }}>Key</th>
                        <th style={{ padding: '12px 10px' }}>Value</th>
                        <th style={{ padding: '12px 10px', textAlign: 'right', width: '100px' }}>Action</th>
                    </tr>
                    </thead>
                    <tbody>
                    {options.map((opt, index) => {
                        const isBoolean = opt.value === 'true' || opt.value === 'false' || typeof opt.value === 'boolean';
                        const isEditing = editingId === opt.id;

                        return (
                            <tr key={opt.id || index} style={{ borderBottom: '1px solid #f0f4f2' }}>
                                <td style={{ padding: '12px 10px', color: '#71807e' }}>{index + 1}</td>
                                <td style={{ padding: '12px 10px', fontWeight: '600', color: '#162333' }}>{opt.key}</td>
                                <td style={{ padding: '12px 10px', color: '#4a5568' }}>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={editValue}
                                            onChange={(e) => setEditValue(e.target.value)}
                                            style={{ padding: '6px 8px', width: '100%', border: '1px solid #dbe2dd', borderRadius: '4px' }}
                                        />
                                    ) : (
                                        <span>{String(opt.value)}</span>
                                    )}
                                </td>
                                <td style={{ padding: '12px 10px', textAlign: 'right' }}>
                                    {isEditing ? (
                                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                                            <button
                                                onClick={() => handleSave(opt.id)}
                                                style={{ color: '#fff', background: '#28a745', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}
                                            >
                                                Save
                                            </button>
                                            <button
                                                onClick={() => setEditingId(null)}
                                                style={{ color: '#333', background: '#e2e8f0', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    ) : isBoolean ? (
                                        <button
                                            onClick={() => handleToggle(opt.id, String(opt.value))}
                                            style={{ color: '#007bff', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '500', padding: 0 }}
                                        >
                                            {String(opt.value) === 'true' ? 'Disable' : 'Enable'}
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => {
                                                setEditingId(opt.id);
                                                setEditValue(opt.value);
                                            }}
                                            style={{ color: '#007bff', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '500', padding: 0 }}
                                        >
                                            Edit
                                        </button>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}