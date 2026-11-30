import { useState, useEffect } from 'react';
import { postsApi } from '../api/postsApi';

export default function PostDetail({ slug, goTo }) {
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        postsApi.bySlug(slug)
            .then(data => {
                setPost(data);
                setLoading(false);
            })
            .catch(() => {
                setError(true);
                setLoading(false);
            });
    }, [slug]);

    if (loading) return <p className="loading-state">Loading post...</p>;
    if (error || !post) return <p className="inner-page page-width">The post was not found or is blocked.</p>;

    return (
        <section className="inner-page">
            <div className="page-width" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <button className="text-link" onClick={() => goTo('home')} style={{ marginBottom: '20px' }}>
                    ← Back to home
                </button>
                <p className="eyebrow">{new Date(post.createdAt).toLocaleDateString('cs-CZ')}</p>
                <h1>{post.title}</h1>

                <div
                    className="post-content"
                    dangerouslySetInnerHTML={{ __html: post.content }}
                    style={{ marginTop: '30px', lineHeight: '1.6' }}
                />
            </div>
        </section>
    );
}