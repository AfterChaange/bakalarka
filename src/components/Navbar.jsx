import { useState } from 'react';
import { useSiteData } from '../hooks/useSiteData';
import { resolveMenuLink } from '../utils/menuLinks';

export default function Navbar() {
    const { menuItems, activeYear } = useSiteData();
    const [dropdownOpen, setDropdownOpen] = useState(false);

    return (
        <nav className="navbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 30px', background: '#fff', borderBottom: '1px solid #dfe4df' }}>
            <div className="navbar-brand">
                <a href="/" style={{ fontWeight: 'bold', fontSize: '18px', textDecoration: 'none', color: '#162333' }}>
                    VJIMC
                </a>
            </div>

            <ul className="navbar-nav" style={{ display: 'flex', listStyle: 'none', gap: '25px', alignItems: 'center', margin: 0 }}>
                {menuItems.map((item, index) => {
                    const isYearDropdown = item.link === '/years' || item.title.toLowerCase().includes('year');

                    if (isYearDropdown && activeYear) {
                        return (
                            <li
                                key={item.id || index}
                                style={{ position: 'relative' }}
                                onMouseEnter={() => setDropdownOpen(true)}
                                onMouseLeave={() => setDropdownOpen(false)}
                            >
                                <button
                                    style={{ background: 'none', border: 'none', fontSize: '16px', cursor: 'pointer', color: '#162333', fontWeight: '500' }}
                                    onClick={() => setDropdownOpen(!dropdownOpen)}
                                >
                                    Year {activeYear.calendarYear} ▾
                                </button>

                                {dropdownOpen && (
                                    <div style={{
                                        position: 'absolute',
                                        top: '100%',
                                        left: 0,
                                        background: '#fff',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                        borderRadius: '6px',
                                        padding: '10px 0',
                                        minWidth: '260px',
                                        zIndex: 100,
                                        border: '1px solid #e2e8f0'
                                    }}>
                                        <div style={{ padding: '8px 20px', fontWeight: 'bold', color: '#2c3e50', borderBottom: '1px solid #f0f0f0' }}>
                                            {activeYear.yearNumber}th Annual Competition ({activeYear.calendarYear})
                                        </div>
                                        <a href={`/years/${activeYear.calendarYear}/programme`} style={{ display: 'block', padding: '8px 20px', color: '#333', textDecoration: 'none' }}>Programme</a>
                                        <a href={`/years/${activeYear.calendarYear}/results`} style={{ display: 'block', padding: '8px 20px', color: '#333', textDecoration: 'none' }}>Results</a>
                                        <a href={`/years/${activeYear.calendarYear}/registration`} style={{ display: 'block', padding: '8px 20px', color: '#333', textDecoration: 'none' }}>Registration</a>
                                    </div>
                                )}
                            </li>
                        );
                    }

                    return (
                        <li key={item.id || index}>
                            <a href={resolveMenuLink(item.link)} style={{ textDecoration: 'none', color: '#333', fontSize: '16px' }}>
                                {item.title}
                            </a>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}