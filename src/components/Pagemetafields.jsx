// Shared page fields used by both the Jodit and GrapesJS editors.
export default function PageMetaFields({
    pages,
    editingId = null,
    parentId,
    setParentId,
    showInNavbar,
    setShowInNavbar,
}) {
    const parentOptions = pages.filter((page) => !page.parentId && page.id !== editingId);
    const hasChildren = editingId !== null && pages.some((page) => page.parentId === editingId);

    return (
        <div className="form-row">
            <label>
                Parent page
                <select
                    value={parentId}
                    onChange={(event) => setParentId(event.target.value)}
                    disabled={hasChildren}
                    style={{
                        display: 'block',
                        width: '100%',
                        marginTop: '7px',
                        padding: '10px',
                        border: '1px solid #dbe2dd',
                        background: '#fbfcfb',
                        borderRadius: '2px',
                    }}
                >
                    <option value="">None (top level)</option>
                    {parentOptions.map((page) => (
                        <option key={page.id} value={page.id}>
                            {page.title}
                        </option>
                    ))}
                </select>
                {hasChildren && (
                    <small style={{ color: '#71807e' }}>
                        This page has sub-pages, so it must stay at the top level.
                    </small>
                )}
            </label>
            <label
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    alignSelf: 'end',
                    paddingBottom: '10px',
                }}
            >
                <input
                    type="checkbox"
                    checked={showInNavbar}
                    onChange={(event) => setShowInNavbar(event.target.checked)}
                />
                Show in navigation menu
            </label>
        </div>
    );
}
