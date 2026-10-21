import { useState, useEffect } from 'react';
import RegisterForm from './components/RegisterForm';
import ResultList from './components/ResultList';
import AdminPanel from './components/AdminPanel';
import axios from 'axios';

const navItems = [
    ['home', 'Home'],
    ['competition', 'Competition'],
    ['program', 'Program'],
    ['registration', 'Registration'],
    ['results', 'Results'],
];

function App() {
    const [page, setPage] = useState('home');
    const [currentSlug, setCurrentSlug] = useState(null);
    const [customPages, setCustomPages] = useState([]);

    // Load logged-in user from localStorage
    const [currentUser, setCurrentUser] = useState(() => {
        const savedUser = localStorage.getItem('vjimc_current_user');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    // Load active custom pages for navigation
    useEffect(() => {
        axios.get('http://localhost:8080/api/pages')
            .then(res => {
                setCustomPages(res.data.filter(p => p.active));
            })
            .catch(err => console.error('Failed to load custom pages', err));
    }, [page]);

    const goTo = (nextPage, slug = null) => {
        setPage(nextPage);
        setCurrentSlug(slug);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleLoginSuccess = (user) => {
        setCurrentUser(user);
        localStorage.setItem('vjimc_current_user', JSON.stringify(user));
        const userIsAdmin = user.role === 'ADMIN' || user.role === 'SUPER_ADMIN';
        goTo(userIsAdmin ? 'admin' : 'results');
    };

    const handleLogout = () => {
        setCurrentUser(null);
        localStorage.removeItem('vjimc_current_user');
        goTo('home');
    };

    const isAdmin = currentUser && (currentUser.role === 'ADMIN' || currentUser.role === 'SUPER_ADMIN');

    return (
        <div className="site-shell">
            <header className="site-header">
                <div className="topbar">
                    <button className="brand" onClick={() => goTo('home')} aria-label="VJIMC Home">
                        <span className="brand-mark">VJ</span>
                        <span>
                            <strong>VJIMC</strong>
                            <small>Vojtěch Jarník International Mathematical Competition</small>
                        </span>
                    </button>
                    <nav className="main-nav" aria-label="Main Navigation">
                        {navItems.map(([id, label]) => (
                            <button className={page === id ? 'active' : ''} onClick={() => goTo(id)} key={id}>
                                {label}
                            </button>
                        ))}
                        {/* Dynamicky přidané stránky z CMS / Page Builderu */}
                        {customPages.map(p => (
                            <button
                                className={page === 'page-detail' && currentSlug === p.slug ? 'active' : ''}
                                onClick={() => goTo('page-detail', p.slug)}
                                key={p.id}
                            >
                                {p.title}
                            </button>
                        ))}
                        {isAdmin && (
                            <button className={page === 'admin' ? 'active' : ''} onClick={() => goTo('admin')}>
                                Administration
                            </button>
                        )}
                    </nav>

                    {currentUser ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#162333' }}>
                                {currentUser.name} ({currentUser.role})
                            </span>
                            <button className="header-cta" onClick={handleLogout} style={{ background: '#63716f' }}>Log Out</button>
                        </div>
                    ) : (
                        <button className="header-cta" onClick={() => goTo('login')}>Log In</button>
                    )}
                </div>
            </header>

            <main>
                {page === 'home' && <Home goTo={goTo} />}
                {page === 'competition' && <Competition />}
                {page === 'program' && <Program />}
                {page === 'registration' && <Registration />}
                {page === 'results' && <Results />}
                {page === 'login' && <LoginForm onLogin={handleLoginSuccess} />}
                {page === 'admin' && (isAdmin ? <Admin /> : <Home goTo={goTo} />)}
                {page === 'post-detail' && <PostDetail slug={currentSlug} goTo={goTo} />}
                {page === 'page-detail' && <DynamicPageDetail slug={currentSlug} goTo={goTo} />}
                {page === 'contact' && <Contact />}
            </main>

            <footer className="site-footer">
                <div>
                    <strong>VJIMC</strong>
                    <p>International mathematical competition for students in Ostrava.</p>
                </div>
                <div className="footer-links">
                    <button onClick={() => goTo('competition')}>About Competition</button>
                    <button onClick={() => goTo('program')}>Program</button>
                    <button onClick={() => goTo('contact')}>Contact</button>
                </div>
                <span>© 2026 University of Ostrava</span>
            </footer>
        </div>
    );
}

function LoginForm({ onLogin }) {
    const [email, setEmail] = useState('');
    const [passwd, setPasswd] = useState('');
    const [error, setError] = useState('');

    const handleLoginSubmit = (e) => {
        e.preventDefault();
        setError('');

        axios.post('http://localhost:8080/api/users/login', { email, passwd })
            .then(res => {
                onLogin(res.data);
            })
            .catch(() => {
                setError('Invalid email or password.');
            });
    };

    return (
        <section className="inner-page">
            <div className="page-width" style={{ maxWidth: '440px', margin: '0 auto' }}>
                <div className="register-card" style={{ padding: '40px' }}>
                    <div className="card-heading">
                        <p className="eyebrow">Authentication</p>
                        <h2>System Login</h2>
                    </div>
                    {error && <p className="form-message error">{error}</p>}
                    <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                        <label>
                            Email
                            <input type="email" placeholder="admin@vjimc.cz" value={email} onChange={e => setEmail(e.target.value)} required />
                        </label>
                        <label>
                            Password
                            <input type="password" placeholder="••••••••" value={passwd} onChange={e => setPasswd(e.target.value)} required />
                        </label>
                        <button className="button button-primary full-width" type="submit">Log In <span>↗</span></button>
                    </form>
                </div>
            </div>
        </section>
    );
}

function Home({ goTo }) {
    const [posts, setPosts] = useState([]);

    useEffect(() => {
        axios.get('http://localhost:8080/api/posts')
            .then(res => {
                setPosts(res.data.filter(p => p.active));
            })
            .catch(err => console.error(err));
    }, []);

    return (
        <>
            <section className="hero-section">
                <div className="hero-content page-width">
                    <p className="eyebrow">University of Ostrava · Faculty of Science</p>
                    <h1>Mathematics without<br /><em>borders.</em></h1>
                    <p className="hero-lead">Vojtěch Jarník International Mathematical Competition brings together top math students from all over the world.</p>
                    <div className="hero-actions">
                        <button className="button button-primary" onClick={() => goTo('registration')}>Register Participant <span>↗</span></button>
                        <button className="button button-ghost light" onClick={() => goTo('competition')}>Learn More</button>
                    </div>
                    <div className="event-badge"><span className="pulse-dot" /> April 22, 2026 · Ostrava, Czech Republic</div>
                </div>
                <div className="hero-geometry" aria-hidden="true"><span>∑</span><span>π</span><span>∞</span></div>
            </section>

            {posts.length > 0 && (
                <section className="page-width" style={{ margin: '50px auto' }}>
                    <h2>Latest News & Posts</h2>
                    <div style={{ display: 'grid', gap: '20px', marginTop: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
                        {posts.map(post => (
                            <article key={post.id} className="paper-card" style={{ padding: '25px', cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }} onClick={() => goTo('post-detail', post.slug)}>
                                <div>
                                    <small style={{ color: '#63716f' }}>{new Date(post.createdAt).toLocaleDateString()}</small>
                                    <h3 style={{ margin: '10px 0' }}>{post.title}</h3>
                                    <div dangerouslySetInnerHTML={{ __html: post.content.replace(/<[^>]*>?/gm, '').substring(0, 100) + '...' }} />
                                </div>
                                <span style={{ marginTop: '15px', fontWeight: 'bold', color: '#e75c38' }}>Read more →</span>
                            </article>
                        ))}
                    </div>
                </section>
            )}
        </>
    );
}

function PostDetail({ slug, goTo }) {
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        axios.get(`http://localhost:8080/api/posts`)
            .then(res => {
                const found = res.data.find(p => p.slug === slug);
                if (found) {
                    setPost(found);
                } else {
                    setError(true);
                }
                setLoading(false);
            })
            .catch(() => {
                setError(true);
                setLoading(false);
            });
    }, [slug]);

    if (loading) return <p className="loading-state">Loading post...</p>;
    if (error || !post) return <section className="inner-page page-width"><h2>Post not found or blocked.</h2><button className="button button-primary" onClick={() => goTo('home')} style={{ marginTop: '20px' }}>Back to Home</button></section>;

    return (
        <section className="inner-page">
            <div className="page-width" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <button className="button button-outline" onClick={() => goTo('home')} style={{ marginBottom: '20px' }}>
                    ← Back to Home
                </button>
                <p className="eyebrow">{new Date(post.createdAt).toLocaleDateString()}</p>
                <h1>{post.title}</h1>
                <div
                    className="dynamic-content"
                    dangerouslySetInnerHTML={{ __html: post.content }}
                    style={{ marginTop: '30px' }}
                />
            </div>
        </section>
    );
}

function DynamicPageDetail({ slug, goTo }) {
    const [pageData, setPageData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        axios.get(`http://localhost:8080/api/pages`)
            .then(res => {
                const found = res.data.find(p => p.slug === slug);
                if (found) {
                    setPageData(found);
                } else {
                    setError(true);
                }
                setLoading(false);
            })
            .catch(() => {
                setError(true);
                setLoading(false);
            });
    }, [slug]);

    if (loading) return <p className="loading-state">Loading page...</p>;
    if (error || !pageData) return <section className="inner-page page-width"><h2>Page not found or blocked.</h2><button className="button button-primary" onClick={() => goTo('home')} style={{ marginTop: '20px' }}>Back to Home</button></section>;

    return (
        <section className="inner-page">
            <div className="page-width" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <div
                    className="dynamic-content"
                    dangerouslySetInnerHTML={{ __html: pageData.content }}
                    style={{ marginTop: '20px' }}
                />
            </div>
        </section>
    );
}

function Competition() {
    return <PageHero title={<>About Competition</>} intro="VJIMC is an international mathematical competition organized by the University of Ostrava.">
        <div className="content-columns">
            <article className="paper-card"><p className="eyebrow">Tradition since 1991</p><h2>An idea that<br /><em>endures.</em></h2><p>Vojtěch Jarník International Mathematical Competition was founded as a space for informal meetings of young mathematicians.</p></article>
            <aside className="quote-card"><span className="quote-mark">“</span><blockquote>It is not just about the result. It is about the journey you take to get there.</blockquote><small>— VJIMC team</small></aside>
        </div>
    </PageHero>;
}

function Program() {
    const items = [['08:30', 'Participant Registration', 'Main Building OU'], ['09:30', 'Opening Ceremony', 'Lecture Hall A'], ['10:00', 'Mathematical Competition', 'Solving time: 5 hours']];
    return <PageHero title={<>Daily Program</>} intro="A day full of focus, inspiration, and meeting people awaits you.">
        <div className="schedule">{items.map(([time, title, detail]) => <div className="schedule-row" key={time}><strong>{time}</strong><div><h3>{title}</h3><p>{detail}</p></div><span>→</span></div>)}</div>
    </PageHero>;
}

function Registration() {
    return <PageHero title={<>Become a<br /><em>participant.</em></>} intro="Registration for VJIMC 2026 is open.">
        <div className="registration-layout"><div className="register-benefits"><h2>Why register?</h2><ul><li><span>✓</span> Test your skills against talented students</li><li><span>✓</span> Gain experience from an international competition</li></ul></div><RegisterForm /></div>
    </PageHero>;
}

function Results() {
    return <PageHero title={<>Competition<br /><em>results.</em></>} intro="Check out the rankings and results of the contestants.">
        <ResultList />
    </PageHero>;
}

function Admin() {
    return <PageHero title={<>System<br /><em>administration.</em></>} intro="User management, role assignments, and access control.">
        <AdminPanel />
    </PageHero>;
}

function Contact() {
    return <PageHero title={<>Get in<br /><em>touch.</em></>} intro="Have a question about the organization? Contact the VJIMC team.">
        <article className="paper-card"><p className="eyebrow">Organizational Team</p><h2>We are here for<br /><em>you.</em></h2><p>University of Ostrava<br />30. dubna 22, Ostrava</p></article>
    </PageHero>;
}

function PageHero({ title, intro, children }) {
    return <section className="inner-page"><div className="page-width"><p className="eyebrow">VJIMC 2026</p><h1>{title}</h1><p className="page-lead">{intro}</p>{children}</div></section>;
}

export default App;