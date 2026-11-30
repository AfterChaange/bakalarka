import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useParams } from 'react-router-dom';
import RegisterForm from './components/RegisterForm';
import ResultList from './components/ResultList';
import AdminPanel from './components/AdminPanel';
import Maps from './components/maps.jsx';
import DelegateDashboard from "./components/DelegateDashboard.jsx";
import {
    GdprPage,
    PreviousProblemsPage,
    RulesPage,
    UsefulInfoPage,
} from './components/InformationPages';
import { getApiError } from './api/httpClient';
import { pagesApi } from './api/pagesApi';
import { postsApi } from './api/postsApi';
import { sponsorsApi } from './api/sponsorsApi';
import { usersApi } from './api/usersApi';
import { useAuth, hasRole } from './hooks/useAuth';
import { useSiteData } from './hooks/useSiteData';
import { resolveMenuLink } from './utils/menuLinks';

const defaultSponsors = [
    { id: 'wincent', name: 'Wincent', logoUrl: '/img/Wincent_logo_V_Color.png' },
    { id: 'qminers', name: 'Qminers', logoUrl: '/img/QMINERS2024.png' },
    { id: 'cms', name: 'CMS', logoUrl: '/img/CMS_logo_CZ_rgb_2023b.png' },
];

const primaryNavigationLinks = [
    { title: 'Previous Problems', path: '/previous-problems' },
    { title: 'Rules', path: '/rules' },
    { title: 'Useful Info', path: '/useful-info' },
    { title: 'GDPR', path: '/gdpr' },
];

// Hlavní export obalený v Routeru
export default function AppWrapper() {
    return (
        <BrowserRouter>
            <App />
        </BrowserRouter>
    );
}

function App() {
    const navigate = useNavigate();
    const { menuItems, activeYear } = useSiteData();
    const [openDropdown, setOpenDropdown] = useState(null);
    const { currentUser, login, logout } = useAuth();

    const handleLoginSuccess = (user) => {
        login(user);
        const role = user.role ? user.role.toUpperCase() : '';
        if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
            navigate('/admin');
        } else if (role === 'DELEGAT') {
            navigate('/delegate');
        } else {
            navigate('/results');
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/home');
    };

    const isAdmin = hasRole(currentUser, ['ADMIN', 'SUPER_ADMIN']);
    const isDelegate = hasRole(currentUser, 'DELEGAT');

    return (
        <div className="site-shell">
            <header className="site-header">
                <div className="topbar">
                    <button className="brand" onClick={() => navigate('/home')} aria-label="VJIMC Home">
                        <span className="brand-mark">VJ</span>
                        <span>
                            <strong>VJIMC</strong>
                            <small>Vojtěch Jarník International Mathematical Competition</small>
                        </span>
                    </button>

                    <nav className="main-nav" aria-label="Main navigation">
                        {activeYear && (
                            <div
                                className="nav-item"
                                onMouseEnter={() => setOpenDropdown('active-year')}
                                onMouseLeave={() => setOpenDropdown(null)}
                            >
                                <button
                                    aria-expanded={openDropdown === 'active-year'}
                                    onClick={() => setOpenDropdown(openDropdown === 'active-year' ? null : 'active-year')}
                                >
                                    Year {activeYear.calendarYear} <span className="nav-caret" aria-hidden="true">▾</span>
                                </button>
                                {openDropdown === 'active-year' && (
                                    <div className="nav-dropdown">
                                        <div style={{ padding: '8px 16px', fontWeight: 'bold', fontSize: '0.85rem', borderBottom: '1px solid #eee', color: '#555' }}>
                                            {activeYear.yearNumber}th Annual ({activeYear.calendarYear})
                                        </div>
                                        <button onClick={() => { navigate('/program'); setOpenDropdown(null); }}>Programme</button>
                                        <button onClick={() => { navigate('/results'); setOpenDropdown(null); }}>Results</button>
                                        <button onClick={() => { navigate('/registration'); setOpenDropdown(null); }}>Registration</button>
                                    </div>
                                )}
                            </div>
                        )}

                        {primaryNavigationLinks.map(({ title, path }) => {
                            const configuredItem = menuItems.find(
                                (item) => item.title?.trim().toLowerCase() === title.toLowerCase()
                            );
                            const targetLink = configuredItem
                                ? resolveMenuLink(configuredItem.link)
                                : path;

                            return (
                                <button key={title} onClick={() => navigate(targetLink)}>
                                    {title}
                                </button>
                            );
                        })}

                        {/* Administration is available to administrators only. */}
                        {isAdmin && (
                            <button onClick={() => navigate('/admin')}>
                                Administration
                            </button>
                        )}

                        {/* The delegate dashboard is available to delegates only. */}
                        {isDelegate && (
                            <button onClick={() => navigate('/delegate')}>
                                Delegate Panel
                            </button>
                        )}

                        {!currentUser && (
                            <button onClick={() => navigate('/login')}>Log in</button>
                        )}
                    </nav>

                    {currentUser ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#162333' }}>
                                {currentUser.name} {currentUser.lastName} ({currentUser.role})
                            </span>
                            <button className="header-cta" onClick={handleLogout} style={{ background: '#63716f' }}>Log Out</button>
                        </div>
                    ) : null}
                </div>
            </header>

            <main>
                <Routes>
                    <Route path="/" element={<Home currentUser={currentUser} activeYear={activeYear} />} />
                    <Route path="/home" element={<Home currentUser={currentUser} activeYear={activeYear} />} />
                    <Route path="/competition" element={<Competition activeYear={activeYear} />} />
                    <Route path="/program" element={<Program activeYear={activeYear} />} />
                    <Route path="/registration" element={<Registration activeYear={activeYear} />} />
                    <Route path="/results" element={<Results activeYear={activeYear} />} />
                    <Route path="/login" element={<LoginForm onLogin={handleLoginSuccess} activeYear={activeYear} />} />
                    <Route path="/previous-problems" element={<PreviousProblemsPage />} />
                    <Route path="/problems" element={<PreviousProblemsPage />} />
                    <Route path="/rules" element={<RulesPage />} />
                    <Route path="/useful-info" element={<UsefulInfoPage />} />
                    <Route path="/usefulinfo" element={<UsefulInfoPage />} />
                    <Route path="/gdpr" element={<GdprPage />} />
                    <Route path="/admin" element={isAdmin ? <Admin activeYear={activeYear} /> : <Home currentUser={currentUser} activeYear={activeYear} />} />
                    <Route path="/delegate" element={isDelegate ? <DelegatePanel currentUserId={currentUser.id} activeYear={activeYear} /> : <Home currentUser={currentUser} activeYear={activeYear} />} />
                    <Route path="/post/:slug" element={<PostDetail />} />
                    <Route path="/page/:slug" element={<DynamicPageDetail />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/maps" element={<Maps />} />
                    <Route path="*" element={
                        <PageHero title="Page not found." intro="The page you're looking for may have moved or no longer exists." activeYear={activeYear}>
                            <button className="button button-primary" onClick={() => navigate('/home')}>Back to Home <span>↗</span></button>
                        </PageHero>
                    } />
                </Routes>
            </main>

            <footer className="site-footer">
                <div>
                    <strong>VJIMC</strong>
                    <p>International mathematical competition for students in Ostrava.</p>
                </div>

                {/* Faculty logo */}
                <div className="footer-logo-wrapper">
                    <span className="footer-logo-label">Organized by</span>
                    <img
                        src="/img/FACULTY OF SCIENCE-bilo-barevna.png"
                        alt="Faculty of Science, University of Ostrava"
                        className="footer-logo"
                    />
                </div>

                <div className="footer-links">
                    <button onClick={() => navigate('/competition')}>About Competition</button>
                    <button onClick={() => navigate('/program')}>Program</button>
                    <button onClick={() => navigate('/contact')}>Contact</button>
                    <button onClick={() => navigate('/maps')}>Maps</button>
                </div>
                <span>© 2026 University of Ostrava</span>
            </footer>
        </div>
    );
}

function LoginForm({ onLogin, activeYear }) {
    const [email, setEmail] = useState('');
    const [passwd, setPasswd] = useState('');
    const [error, setError] = useState('');

    const handleLoginSubmit = (e) => {
        e.preventDefault();
        setError('');

        usersApi.login({ email, passwd })
            .then(onLogin)
            .catch(err => setError(getApiError(err, 'Invalid email or password.')));
    };

    return (
        <PageHero title="Welcome back." intro="Sign in to continue to your VJIMC account." activeYear={activeYear}>
            <div className="login-layout">
                <div className="register-card">
                    <div className="card-heading">
                        <p className="eyebrow">Authentication</p>
                        <h2>System Login</h2>
                    </div>
                    {error && <p className="form-message error">{error}</p>}
                    <form onSubmit={handleLoginSubmit}>
                        <label>
                            Email
                            <input type="email" placeholder="ponima53@osu.cz" value={email} onChange={e => setEmail(e.target.value)} required />
                        </label>
                        <label>
                            Password
                            <input type="password" placeholder="••••••••" value={passwd} onChange={e => setPasswd(e.target.value)} required />
                        </label>
                        <button className="button button-primary full-width" type="submit">Log In <span>↗</span></button>
                    </form>
                </div>
            </div>
        </PageHero>
    );
}

function Home({ currentUser, activeYear }) {
    const navigate = useNavigate();
    const [posts, setPosts] = useState([]);
    const [sponsors, setSponsors] = useState(defaultSponsors);
    const isDelegate = currentUser && currentUser.role && currentUser.role.toUpperCase() === 'DELEGAT';

    useEffect(() => {
        postsApi.list()
            .then(data => setPosts(data.filter(p => p.active)))
            .catch(err => console.error(err));

        sponsorsApi.list()
            .then(setSponsors)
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
                        {isDelegate ? (
                            <button className="button button-primary" onClick={() => navigate('/delegate')}>
                                Manage University Participants <span>↗</span>
                            </button>
                        ) : (
                            <button className="button button-primary" onClick={() => navigate('/registration')}>
                                Register Participant <span>↗</span>
                            </button>
                        )}
                        <button className="button button-ghost light" onClick={() => navigate('/competition')}>Learn More</button>
                    </div>
                    <div className="event-badge">
                        <span className="pulse-dot" />
                        {activeYear ? `Active Year: ${activeYear.calendarYear} (${activeYear.yearNumber}th Annual)` : 'Ostrava, Czech Republic'}
                    </div>
                </div>
                <div className="hero-geometry" aria-hidden="true"><span>∑</span><span>π</span><span>∞</span></div>
            </section>

            {sponsors.length > 0 && (
                <section className="sponsors-section" aria-labelledby="sponsors-heading">
                    <div className="sponsors-inner page-width">
                        <h2 id="sponsors-heading">With support from</h2>
                        <div className="sponsors-logos">
                            {sponsors.map(sponsor => (
                                <img key={sponsor.id} src={sponsor.logoUrl} alt={sponsor.name} />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {posts.length > 0 && (
                <section className="page-width news-section">
                    <div className="news-heading">
                        <p className="eyebrow">From the competition</p>
                        <h2>Latest news<span>.</span></h2>
                    </div>
                    <div className="news-grid">
                        {posts.map(post => (
                            <article key={post.id} className="paper-card news-card" onClick={() => navigate(`/post/${post.slug}`)}>
                                <div>
                                    <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString()}</time>
                                    <h3>{post.title}</h3>
                                    <div dangerouslySetInnerHTML={{ __html: post.content.replace(/<[^>]*>?/gm, '').substring(0, 100) + '...' }} />
                                </div>
                                <span className="news-read-more">Read story <span aria-hidden="true">↗</span></span>
                            </article>
                        ))}
                    </div>
                </section>
            )}
        </>
    );
}

function PostDetail() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        postsApi.bySlug(slug)
            .then(found => {
                if (found) setPost(found);
                else setError(true);
                setLoading(false);
            })
            .catch(() => {
                setError(true);
                setLoading(false);
            });
    }, [slug]);

    if (loading) return <PageHero title="Loading story…" intro="Fetching the latest from VJIMC." />;
    if (error || !post) return (
        <PageHero title="Story unavailable." intro="This post was not found or is no longer available.">
            <button className="button button-primary" onClick={() => navigate('/home')}>Back to Home <span>↗</span></button>
        </PageHero>
    );

    return (
        <PageHero title={post.title} intro={new Date(post.createdAt).toLocaleDateString()}>
            <article className="paper-card article-content">
                <button className="button button-outline article-back" onClick={() => navigate('/home')}>
                    ← Back to Home
                </button>
                <div className="dynamic-content" dangerouslySetInnerHTML={{ __html: post.content }} />
            </article>
        </PageHero>
    );
}

function DynamicPageDetail() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [pageData, setPageData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        pagesApi.bySlug(slug)
            .then(found => {
                if (found) setPageData(found);
                else setError(true);
                setLoading(false);
            })
            .catch(() => {
                setError(true);
                setLoading(false);
            });
    }, [slug]);

    if (loading) return <PageHero title="Loading page…" intro="Fetching this VJIMC page." />;
    if (error || !pageData) return (
        <PageHero title="Page unavailable." intro="This page was not found or is no longer available.">
            <button className="button button-primary" onClick={() => navigate('/home')}>Back to Home <span>↗</span></button>
        </PageHero>
    );

    return (
        <PageHero title={pageData.title} intro="Explore more about the Vojtěch Jarník International Mathematical Competition.">
            <article className="paper-card article-content">
                <div className="dynamic-content" dangerouslySetInnerHTML={{ __html: pageData.content }} />
            </article>
        </PageHero>
    );
}

function Competition({ activeYear }) {
    return <PageHero title={<>About Competition</>} intro="VJIMC is an international mathematical competition organized by the University of Ostrava." activeYear={activeYear}>
        <div className="content-columns">
            <article className="paper-card"><p className="eyebrow">Tradition since 1991</p><h2>An idea that<br /><em>endures.</em></h2><p>Vojtěch Jarník International Mathematical Competition was founded as a space for informal meetings of young mathematicians.</p></article>
            <aside className="quote-card"><span className="quote-mark">“</span><blockquote>It is not just about the result. It is about the journey you take to get there.</blockquote><small>— VJIMC team</small></aside>
        </div>
    </PageHero>;
}

function Program({ activeYear }) {
    const items = [['08:30', 'Participant Registration', 'Main Building OU'], ['09:30', 'Opening Ceremony', 'Lecture Hall A'], ['10:00', 'Mathematical Competition', 'Solving time: 5 hours']];
    return <PageHero title={<>Daily Program</>} intro="A day full of focus, inspiration, and meeting people awaits you." activeYear={activeYear}>
        <div className="schedule">{items.map(([time, title, detail]) => <div className="schedule-row" key={time}><strong>{time}</strong><div><h3>{title}</h3><p>{detail}</p></div><span>→</span></div>)}</div>
    </PageHero>;
}

function Registration({ activeYear }) {
    return <PageHero title={<>Become a<br /><em>participant.</em></>} intro="Registration is open." activeYear={activeYear}>
        <div className="registration-layout"><div className="register-benefits"><h2>Why register?</h2><ul><li><span>✓</span> Test your skills against talented students</li><li><span>✓</span> Gain experience from an international competition</li></ul></div><RegisterForm /></div>
    </PageHero>;
}

function Results({ activeYear }) {
    return <PageHero title={<>Competition<br /><em>results.</em></>} intro="Check out the rankings and results of the contestants." activeYear={activeYear}>
        <ResultList />
    </PageHero>;
}

function Admin({ activeYear }) {
    return <PageHero title={<>System<br /><em>administration.</em></>} intro="User management, role assignments, and access control." activeYear={activeYear}>
        <AdminPanel />
    </PageHero>;
}

function DelegatePanel({ currentUserId, activeYear }) {
    return <PageHero title={<>Delegate<br /><em>dashboard.</em></>} intro="Manage participants and university registration under your supervision." activeYear={activeYear}>
        <DelegateDashboard currentUserId={currentUserId} />
    </PageHero>;
}

function Contact() {
    return <PageHero title={<>Get in<br /><em>touch.</em></>} intro="Have a question about the organization? Contact the VJIMC team.">
        <article className="paper-card"><p className="eyebrow">Organizational Team</p><h2>We are here for<br /><em>you.</em></h2><p>University of Ostrava<br />30. dubna 22, Ostrava</p></article>
    </PageHero>;
}

function PageHero({ title, intro, activeYear, children }) {
    const yearText = activeYear ? `${activeYear.calendarYear} (${activeYear.yearNumber}th Annual)` : '2026';
    return (
        <section className="public-page">
            <header className="subpage-masthead">
                <div className="subpage-masthead-inner page-width">
                    <div className="subpage-title">
                        <p className="eyebrow">VJIMC <span>—</span> {yearText}</p>
                        <h1>{title}</h1>
                    </div>
                    <div className="subpage-intro">
                        {intro && <p>{intro}</p>}
                        <span>University of Ostrava <i /> Faculty of Science</span>
                    </div>
                </div>
            </header>
            <div className="page-width page-content">
                {children}
            </div>
        </section>
    );
}