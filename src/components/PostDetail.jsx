import { useState, useEffect } from 'react';
import axios from 'axios';

export default function PostDetail({ slug, goTo }) {
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        axios.get(`http://localhost:8080/api/posts/slug/${slug}`)
            .then(res => {
                setPost(res.data);
                setLoading(false);
            })
            .catch(() => {
                setError(true);
                setLoading(false);
            });
    }, [slug]);

    if (loading) return <p className="loading-state">Načítám příspěvek...</p>;
    if (error || !post) return <p className="inner-page page-width">Příspěvek nebyl nalezen nebo je zablokován.</p>;

    return (
        <section className="inner-page">
            <div className="page-width" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <button className="text-link" onClick={() => goTo('home')} style={{ marginBottom: '20px' }}>
                    ← Zpět na úvod
                </button>
                <p className="eyebrow">{new Date(post.createdAt).toLocaleDateString('cs-CZ')}</p>
                <h1>{post.title}</h1>

                {/* Vykreslení HTML obsahu uloženého z Jodit editoru */}
                <div
                    className="post-content"
                    dangerouslySetInnerHTML={{ __html: post.content }}
                    style={{ marginTop: '30px', lineHeight: '1.6' }}
                />
            </div>
        </section>
    );
}