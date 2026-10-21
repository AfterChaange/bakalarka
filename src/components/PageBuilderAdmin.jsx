import { useEffect, useRef } from 'react';
import axios from 'axios';
import grapesjs from 'grapesjs';
import 'grapesjs/dist/css/grapes.min.css';

export default function PageBuilderAdmin() {
    const editorRef = useRef(null);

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

        // Vlastní stavební bloky
        blockManager.add('section-block', {
            label: '<b>Sekce (Mřížka)</b>',
            content: '<section style="padding: 20px; border: 2px dashed #ccc; margin: 10px 0;"><h3>Nová sekce</h3><p>Sem přetáhněte obsah...</p></section>',
            category: 'Layout'
        });

        blockManager.add('columns-2', {
            label: '<b>2 Sloupce</b>',
            content: '<div style="display: flex; gap: 20px; margin: 15px 0;"><div style="flex: 1; padding: 15px; border: 1px solid #eee;">Levý sloupec</div><div style="flex: 1; padding: 15px; border: 1px solid #eee;">Pravý sloupec</div></div>',
            category: 'Layout'
        });

        blockManager.add('heading-block', {
            label: '<b>Nadpis H2</b>',
            content: '<h2 style="font-size: 28px; font-weight: bold; margin-bottom: 15px; color: #162333;">Hlavní nadpis</h2>',
            category: 'Basic'
        });

        blockManager.add('text-block', {
            label: '<b>Odstavec textu</b>',
            content: '<p style="font-size: 16px; line-height: 1.6; color: #162333;">Sem napište svůj libovolný text...</p>',
            category: 'Basic'
        });

        blockManager.add('list-block', {
            label: '<b>Odrážkový seznam</b>',
            content: '<ul style="margin-left: 20px; line-height: 1.6;"><li>První položka seznamu</li><li>Druhá položka seznamu</li><li>Třetí položka seznamu</li></ul>',
            category: 'Basic'
        });

        blockManager.add('button-block', {
            label: '<b>Tlačítko</b>',
            content: '<a href="#" style="background: #e75c38; color: #fff; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block; font-weight: bold;">Tlačítko</a>',
            category: 'Basic'
        });

        blockManager.add('image-block', {
            label: '<b>Obrázek</b>',
            content: '<img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80" style="width: 100%; border-radius: 8px;" alt="Obrázek" />',
            category: 'Basic'
        });

        blockManager.add('divider-block', {
            label: '<b>Oddělovač čára</b>',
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

        const html = editor.getHtml();
        const css = editor.getCss();
        const fullContent = `<style>${css}</style>${html}`;

        const title = prompt("Zadejte název stránky pro uložení:", "Nová stránka");
        if (!title) return;

        const slug = title
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');

        const payload = {
            title: title,
            slug: slug,
            content: fullContent,
            active: true
        };

        axios.post('http://localhost:8080/api/pages', payload)
            .then(() => {
                alert('Stránka byla úspěšně uložena do databáze!');
            })
            .catch(() => {
                alert('Chyba při ukládání stránky na server.');
            });
    };

    return (
        <div className="results-card" style={{ background: '#f8f9fa', padding: '24px', borderRadius: '12px' }}>
            <div className="results-toolbar" style={{ marginBottom: '20px' }}>
                <div>
                    <p className="eyebrow" style={{ color: '#e75c38', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem' }}>Advanced Page Builder</p>
                    <h2 style={{ color: '#162333', fontSize: '1.5rem', margin: '4px 0 0' }}>Vizuální editor (Elementor styl)</h2>
                </div>
                <div className="toolbar-actions">
                    <button className="button button-primary" onClick={handleSaveLayout} style={{ background: '#e75c38', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}>💾 Uložit stránku</button>
                </div>
            </div>

            {/* Skrytí výchozích interních panelů GrapesJS, aby nedublovaly rozvržení */}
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

            {/* Hlavní responzivní layout s výchozími panely */}
            <div style={{ display: 'flex', gap: '16px', marginTop: '15px', height: '750px' }}>
                {/* Levý panel - bloky v defaultním vzhledu */}
                <div style={{ width: '260px', background: '#ffffff', border: '1px solid #dbe2dd', borderRadius: '10px', padding: '16px', overflowY: 'auto', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
                    <h4 style={{ marginBottom: '15px', fontSize: '0.9rem', color: '#162333', fontWeight: '700' }}>Dostupné bloky</h4>
                    <div id="blocks-container"></div>
                </div>

                {/* Střední editační plátno */}
                <div style={{ flex: 1, background: '#ffffff', border: '1px solid #dbe2dd', borderRadius: '10px', overflow: 'hidden', position: 'relative', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
                    <div id="gjs" style={{ height: '100%', width: '100%' }}></div>
                </div>

                {/* Pravý panel - vlastnosti a styly v defaultním vzhledu */}
                <div style={{ width: '300px', background: '#ffffff', border: '1px solid #dbe2dd', borderRadius: '10px', padding: '16px', overflowY: 'auto', boxShadow: '0 2px 6px rgba(0,0,0,0.02)' }}>
                    <h4 style={{ marginBottom: '15px', fontSize: '0.9rem', color: '#162333', fontWeight: '700' }}>Vlastnosti a styly</h4>
                    <div id="styles-container"></div>
                </div>
            </div>
        </div>
    );
}