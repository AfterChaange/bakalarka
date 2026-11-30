import { useEffect, useState } from 'react';
import { sponsorsApi } from '../api/sponsorsApi';

export default function WidgetsAdmin() {
    const [sponsors, setSponsors] = useState([]);
    const [name, setName] = useState('');
    const [logoUrl, setLogoUrl] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [status, setStatus] = useState('');

    const fetchSponsors = () => sponsorsApi.list()
        .then(setSponsors)
        .catch(() => setError('Nepodařilo se načíst sponzory.'))
        .finally(() => setLoading(false));

    useEffect(() => {
        fetchSponsors();
    }, []);

    const handleSubmit = (event) => {
        event.preventDefault();
        setError('');
        setStatus('');
        setSaving(true);

        sponsorsApi.create({ name: name.trim(), logoUrl: logoUrl.trim() })
            .then(() => {
                setName('');
                setLogoUrl('');
                setStatus('Sponzor byl přidán.');
                return fetchSponsors();
            })
            .catch(() => setError('Nepodařilo se přidat sponzora.'))
            .finally(() => setSaving(false));
    };

    const handleDelete = (sponsor) => {
        if (!window.confirm(`Opravdu odebrat sponzora ${sponsor.name}?`)) return;

        setError('');
        setStatus('');
        sponsorsApi.delete(sponsor.id)
            .then(() => {
                setSponsors(current => current.filter(item => item.id !== sponsor.id));
                setStatus('Sponzor byl odebrán.');
            })
            .catch(() => setError('Nepodařilo se odebrat sponzora.'));
    };

    if (loading) return <p className="loading-state">Načítání sponzorů...</p>;

    return (
        <section className="results-card">
            <div className="results-toolbar">
                <div>
                    <p className="eyebrow">Obsah webu</p>
                    <h2>Sponzoři na hlavní stránce</h2>
                </div>
            </div>

            {error && <p className="form-message error" role="alert">{error}</p>}
            {status && <p className="form-message success" role="status">{status}</p>}

            <div className="sponsor-admin-list">
                {sponsors.length === 0 ? (
                    <p>Zatím nejsou přidáni žádní sponzoři.</p>
                ) : sponsors.map(sponsor => (
                    <div className="sponsor-admin-item" key={sponsor.id}>
                        <img src={sponsor.logoUrl} alt="" />
                        <span>{sponsor.name}</span>
                        <button className="button button-outline" type="button" onClick={() => handleDelete(sponsor)}>
                            Odebrat
                        </button>
                    </div>
                ))}
            </div>

            <form className="sponsor-admin-form" onSubmit={handleSubmit}>
                <h3>Přidat sponzora</h3>
                <div className="form-row">
                    <label>
                        Název sponzora
                        <input value={name} onChange={event => setName(event.target.value)} required maxLength={120} />
                    </label>
                    <label>
                        Adresa loga
                        <input
                            type="text"
                            value={logoUrl}
                            onChange={event => setLogoUrl(event.target.value)}
                            placeholder="/img/logo.png nebo https://..."
                            required
                        />
                    </label>
                </div>
                <button className="button button-primary" type="submit" disabled={saving}>
                    {saving ? 'Ukládání...' : 'Přidat sponzora'}
                </button>
            </form>
        </section>
    );
}
