import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import JoditEditor from 'jodit-react';

export default function PagesAdmin() {
    const editor = useRef(null);
    const [pages, setPages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [editingId, setEditingId] = useState(null);
    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [content, setContent] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    const fetchPages = () => {
        setLoading(true);
        axios.get('http://localhost:8080/api/pages')
            .then(res => { setPages(res.data); setLoading(false); })
            .catch(() => { setError('Failed to load pages.'); setLoading(false); });
    };

    useEffect(() => { fetchPages(); }, []);

    const handleSave = (e) => {
        e.preventDefault();
        const payload = { title, slug, content, active: true };

        const request = editingId
            ? axios.put(`http://localhost:8080/api/pages/${editingId}`, payload)
            : axios.post('http://localhost:8080/api/pages', payload);

        request.then(() => {
            resetForm();
            fetchPages();
        }).catch(() => setError('Failed to save page.'));
    };

    const handleToggleBlock = (id) => {
        axios.put(`http://localhost:8080/api/pages/${id}/toggle-block`)
            .then(fetchPages)
            .catch(() => alert('Failed to change page status.'));
    };

    const startEdit = (page) => {
        setEditingId(page.id);
        setTitle(page.title);
        setSlug(page.slug);
        setContent(page.content);
        setIsCreating(true);
    };

    const resetForm = () => {
        setEditingId(null);
        setTitle('');
        setSlug('');
        setContent('');
        setIsCreating(false);
    };

    if (loading) return <p className="loading-state">Loading pages...</p>;

    return (
        <div className="results-card">
            <div className="results-toolbar">
                <div>
                    <p className="eyebrow">CMS</p>
                    <h2>Pages Management</h2>
                </div>
                <div className="toolbar-actions">
                    {!isCreating && (
                        <button className="button button-primary" onClick={() => setIsCreating(true)}>+ New Page</button>
                    )}
                </div>
            </div>

            {error && <p className="form-message error">{error}</p>}

            {isCreating ? (
                <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
                    <h3>{editingId ? 'Edit Page' : 'Create New Page'}</h3>
                    <div className="form-row">
                        <label>Page Title<input type="text" value={title} onChange={e => setTitle(e.target.value)} required /></label>
                        <label>Slug (URL identifier)<input type="text" value={slug} onChange={e => setSlug(e.target.value)} placeholder="e.g. about-competition" required /></label>
                    </div>
                    <label>Page Content (WYSIWYG Editor)</label>
                    <div style={{ background: '#fff', marginBottom: '40px', color: '#000' }}>
                        <JoditEditor
                            ref={editor}
                            value={content}
                            onChange={newContent => setContent(newContent)}
                        />
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button className="button button-primary" type="submit">Save Page</button>
                        <button className="button button-outline" type="button" onClick={resetForm}>Cancel</button>
                    </div>
                </form>
            ) : (
                <div className="table-wrap">
                    <table>
                        <thead>
                        <tr>
                            <th>Title</th>
                            <th>Slug</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {pages.map(p => (
                            <tr key={p.id}>
                                <td><strong>{p.title}</strong></td>
                                <td><code>/{p.slug}</code></td>
                                <td>
                                        <span style={{ color: p.active ? '#2e7b4b' : '#a83d27', fontWeight: 'bold' }}>
                                            {p.active ? 'Active' : 'Blocked'}
                                        </span>
                                </td>
                                <td>
                                    <button className="table-action" onClick={() => startEdit(p)}>Edit</button> | &nbsp;
                                    <button className="table-action" style={{ color: p.active ? '#a83d27' : '#2e7b4b' }} onClick={() => handleToggleBlock(p.id)}>
                                        {p.active ? 'Block' : 'Unblock'}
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