import { useState, useEffect } from 'react';
import { menuApi } from '../api/menuApi';

export default function MenuBuilderAdmin() {
    const [menuItems, setMenuItems] = useState([]);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        fetchMenu();
    }, []);

    const fetchMenu = () => {
        menuApi.list()
            .then(setMenuItems)
            .catch(() => setError('Failed to load menu items.'));
    };

    const handleSave = () => {
        setError('');
        setMessage('');
        menuApi.save(menuItems)
            .then(() => setMessage('Menu saved successfully.'))
            .catch(() => setError('Failed to save menu.'));
    };

    const handleDelete = (id) => {
        if (!confirm('Delete this menu item?')) return;
        menuApi.remove(id)
            .then(fetchMenu)
            .catch(() => alert('Failed to delete menu item.'));
    };

    const handleAddItem = () => {
        const title = prompt('Enter a menu item name (for example, Year 2026 or Programme):');
        if (!title) return;

        const isDynamic = confirm('Should this item represent the active competition year?\n\nOK = Yes, Cancel = No');

        let link;
        if (!isDynamic) {
            link = prompt('Enter a link (for example, /results or a page slug):', '/');
            if (link === null) return;
        } else {
            link = '/years';
        }

        const newItem = { title, link, dynamicYear: isDynamic, children: [] };
        setMenuItems([...menuItems, newItem]);
    };

    const handleEditItem = (item) => {
        const newTitle = prompt('Edit the name:', item.title);
        if (newTitle === null) return;

        const isDynamic = confirm(`Should this item represent the active competition year?\nCurrent value: ${item.dynamicYear ? 'Yes' : 'No'}\n\nOK = Yes, Cancel = No`);

        let newLink;
        if (!isDynamic) {
            newLink = prompt('Edit the link:', item.link);
            if (newLink === null) return;
        } else {
            newLink = '/years';
        }

        item.title = newTitle;
        item.link = newLink;
        item.dynamicYear = isDynamic;
        setMenuItems([...menuItems]);
    };

    return (
        <div className="results-card" style={{ background: '#fff', padding: '30px', borderRadius: '8px' }}>
            <div className="results-toolbar" style={{ marginBottom: '20px' }}>
                <div>
                    <p className="eyebrow">Navigation</p>
                    <h2>Menu builder</h2>
                </div>
            </div>

            {message && <p className="form-message success" style={{ marginBottom: '15px' }}>{message}</p>}
            {error && <p className="form-message error" style={{ marginBottom: '15px' }}>{error}</p>}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '25px' }}>
                {menuItems.map((item, index) => (
                    <MenuItemRow
                        key={item.id || index}
                        item={item}
                        onEdit={() => handleEditItem(item)}
                        onDelete={() => item.id && handleDelete(item.id)}
                    />
                ))}
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
                <button className="button button-danger" onClick={handleAddItem} style={{ background: '#e75c38', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer' }}>
                    Add new menu item
                </button>
                <button className="button button-primary" onClick={handleSave} style={{ background: '#2c3e50', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer' }}>
                    Save
                </button>
            </div>
        </div>
    );
}

function MenuItemRow({ item, onEdit, onDelete }) {
    return (
        <div style={{ border: '1px solid #dfe4df', borderRadius: '4px', background: '#fbfcfb', padding: '12px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <strong style={{ fontSize: '16px', color: '#162333' }}>{item.title}</strong>
                    {item.dynamicYear ? (
                        <span style={{ background: '#e8f8f5', color: '#1abc9c', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', marginLeft: '10px', fontWeight: 'bold' }}>
                            🔄 Dynamic year
                        </span>
                    ) : (
                        <span style={{ color: '#71807e', marginLeft: '10px', fontSize: '14px' }}>link: {item.link}</span>
                    )}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={onEdit} style={{ background: '#3498db', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>✏️</button>
                    <button onClick={onDelete} style={{ background: '#e74c3c', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>🗑️</button>
                </div>
            </div>

            {item.children && item.children.length > 0 && (
                <div style={{ marginTop: '12px', paddingLeft: '30px', borderLeft: '3px solid #3498db', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {item.children.map((child, cIndex) => (
                        <div key={child.id || cIndex} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '8px 15px', border: '1px solid #e2e8f0', borderRadius: '4px' }}>
                            <div>
                                <strong>{child.title}</strong>
                                <span style={{ color: '#71807e', marginLeft: '10px', fontSize: '13px' }}>link: {child.link}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}