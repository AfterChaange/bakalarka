import { useEffect, useRef, useState } from 'react';
import { pagesApi } from '../api/pagesApi';
import grapesjs from 'grapesjs';
import 'grapesjs/dist/css/grapes.min.css';
import PageMetaFields from './Pagemetafields';

const slugify = (text) => text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export default function PageBuilderAdmin() {
    const editorRef = useRef(null);

    const [pages, setPages] = useState([]);
    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [slugTouched, setSlugTouched] = useState(false);
    const [parentId, setParentId] = useState('');
    const [showInNavbar, setShowInNavbar] = useState(false);
    const [status, setStatus] = useState(null); // { type: 'success' | 'error', text }

    const fetchPages = () => {
        pagesApi.list()
            .then(setPages)
            .catch(() => setStatus({ type: 'error', text: 'Failed to load the list of pages.' }));
    };

    useEffect(() => { fetchPages(); }, []);

    const handleTitleChange = (value) => {
        setTitle(value);
        if (!slugTouched) setSlug(slugify(value));
    };

    useEffect(() => {
        const editor = grapesjs.init({
            container: '#gjs',
            height: '750px',
            width: '100%',
            storageManager: false,
            blockManager: {
                appendTo: '#blocks-container',
            },
            styleManager: {
                appendTo: '#styles-container',
            },
            deviceManager: {
                devices: [
                    { name: 'Desktop', width: '' },
                    { name: 'Mobile', width: '320px', widthMedia: '480px' }
                ]
            }
        });

        editorRef.current = editor;
        const blockManager = editor.BlockManager;

        blockManager.add('section-block', {
            label: '<b>Section (Grid)</b>',
            content: '<section style="padding: 20px; border: 2px dashed #ccc; margin: 10px 0;"><h3>New section</h3><p>Drop content here...</p></section>',
            category: 'Layout'
        });

        blockManager.add('columns-2', {
            label: '<b>Two columns</b>',
            content: '<div style="display: flex; gap: 20px; margin: 15px 0;"><div style="flex: 1; padding: 15px; border: 1px solid #eee;">Left column</div><div style="flex: 1; padding: 15px; border: 1px solid #eee;">Right column</div></div>',
            category: 'Layout'
        });

        blockManager.add('heading-block', {
            label: '<b>H2 heading</b>',
            content: '<h2 style="font-size: 28px; font-weight: bold; margin-bottom: 15px; color: #162333;">Main heading</h2>',
            category: 'Basic'
        });

        blockManager.add('text-block', {
            label: '<b>Text paragraph</b>',
            content: '<p style="font-size: 16px; line-height: 1.6; color: #162333;">Write your text here...</p>',
            category: 'Basic'
        });

        blockManager.add('list-block', {
            label: '<b>Bullet list</b>',
            content: '<ul style="margin-left: 20px; line-height: 1.6;"><li>First list item</li><li>Second list item</li><li>Third list item</li></ul>',
            category: 'Basic'
        });

        blockManager.add('button-block', {
            label: '<b>Button</b>',
            content: '<a href="#" style="background: #e75c38; color: #fff; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block; font-weight: bold;">Button</a>',
            category: 'Basic'
        });

        blockManager.add('image-block', {
            label: '<b>Image</b>',
            content: '<img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80" style="width: 100%; border-radius: 8px;" alt="Image" />',
            category: 'Basic'
        });

        blockManager.add('divider-block', {
            label: '<b>Divider</b>',
            content: '<hr style="border: none; border-top: 1px solid #dbe2dd; margin: 25px 0;" />',
            category: 'Basic'
        });

        return () => {
            editor.destroy();
        };
    }, []);

    const handleSaveLayout = () => {
        const editor = editorRef.current;
        if (!editor) return;

        const cleanTitle = title.trim();
        const cleanSlug = slug.trim();

        if (!cleanTitle || !cleanSlug) {
            setStatus({ type: 'error', text: 'Fill in the page title and slug first.' });
            return;
        }
        if (pages.some(p => p.slug === cleanSlug)) {
            setStatus({ type: 'error', text: `Slug "${cleanSlug}" is already used by another page.` });
            return;
        }

        const payload = {
            title: cleanTitle,
            slug: cleanSlug,
            content: `<style>${editor.getCss()}</style>${editor.getHtml()}`,
            active: true,
            parentId: parentId === '' ? null : Number(parentId),
            showInNavbar,
        };

        pagesApi.create(payload)
            .then(() => {
                setStatus({ type: 'success', text: 'Page saved.' });
                setTitle('');
                setSlug('');
                setSlugTouched(false);
                setParentId('');
                setShowInNavbar(false);
                fetchPages();
            })
            .catch(() => setStatus({ type: 'error', text: 'Failed to save the page to the server.' }));
    };

    return (
        <div className="results-card" style={{ background: '#f8f9fa', padding: '24px', borderRadius: '12px' }}>
            <div className="results-toolbar" style={{ marginBottom: '20px' }}>
                <div>
                    <p className="eyebrow" style={{ color: '#e75c38', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem' }}>Advanced Page Builder</p>
                    <h2 style={{ color: '#162333', fontSize: '1.5rem', margin: '4px 0 0' }}>Visual editor (Elementor style)</h2>
                </div>
                <div className="toolbar-actions">
                    <button className="button button-primary" onClick={handleSaveLayout} style={{ background: '#e75c38', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}>💾 Save page</button>
                </div>
            </div>

            {status && <p className={`form-message ${status.type}`}>{status.text}</p>}

            <div style={{ background: '#ffffff', border: '1px solid #dbe2dd', borderRadius: '10px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="form-row">
                    <label>
                        Page title
                        <input
                            type="text"
                            value={title}
                            onChange={e => handleTitleChange(e.target.value)}
                            style={{ display: 'block', width: '100%', marginTop: '7px', padding: '10px', border: '1px solid #dbe2dd', borderRadius: '2px' }}
                        />
                    </label>
                    <label>
                        Slug (URL)
                        <input
                            type="text"
                            value={slug}
                            onChange={e => { setSlug(e.target.value); setSlugTouched(true); }}
                            style={{ display: 'block', width: '100%', marginTop: '7px', padding: '10px', border: '1px solid #dbe2dd', borderRadius: '2px' }}
                        />
                    </label>
                </div>
                <PageMetaFields
                    pages={pages}
                    parentId={parentId}
                    setParentId={setParentId}
                    showInNavbar={showInNavbar}
                    setShowInNavbar={setShowInNavbar}
                />
            </div>

            <style>{`
                .gjs-pn-panels, .gjs-pn-views, .gjs-pn-commands, .gjs-pn-views-container {
                    display: none !important;
                } 
                .gjs-cv-canvas {
                    width: 100% !important;
                    height: 100% !important;
                    top: 0 !important;
                    background-color: #f4f6f5 !important;
                }
                .gjs-frame {
                    border-radius: 6px !important;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05) !important;
                }
            `}</style>

            <div style={{ display: 'flex', gap: '16px', marginTop: '15px', height: '750px' }}>
                <div style={{ width: '260px', background: '#ffffff', border: '1px solid #dbe2dd', borderRadius: '10px', padding: '16px', overflowY: 'auto', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
                    <h4 style={{ marginBottom: '15px', fontSize: '0.9rem', color: '#162333', fontWeight: '700' }}>Available blocks</h4>
                    <div id="blocks-container"></div>
                </div>

                <div style={{ flex: 1, background: '#ffffff', border: '1px solid #dbe2dd', borderRadius: '10px', overflow: 'hidden', position: 'relative', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
                    <div id="gjs" style={{ height: '100%', width: '100%' }}></div>
                </div>

                <div style={{ width: '300px', background: '#ffffff', border: '1px solid #dbe2dd', borderRadius: '10px', padding: '16px', overflowY: 'auto', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
                    <h4 style={{ marginBottom: '15px', fontSize: '0.9rem', color: '#162333', fontWeight: '700' }}>Properties and styles</h4>
                    <div id="styles-container"></div>
                </div>
            </div>
        </div>
    );
}