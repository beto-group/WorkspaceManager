/**
 * 56_WorkspaceManager - View Factory
 * Implements Safe Agent recovery and FullTab reparenting.
 */
async function View({ folderPath }) {
    const { useState, useEffect, useRef } = dc;

    const SafeRoot = () => {
        const [app, setApp] = useState(null);
        const [error, setError] = useState(null);
        const [key, setKey] = useState(0);

        useEffect(() => {
            const load = async () => {
                try {
                    const { STYLES } = await dc.require(folderPath + "/src/styles/styles.js");
                    const { WorkspaceLayoutViewer } = await dc.require(folderPath + "/src/App.jsx");
                    setApp({ WorkspaceLayoutViewer, STYLES });
                } catch (e) {
                    console.error("Workspace Manager Load Error:", e);
                    setError(e);
                }
            };
            load();
        }, [key]);

        if (error) {
            return (
                <div style={{ color: 'var(--text-error, #ff4444)', padding: '40px', backgroundColor: 'var(--background-primary)', height: '100%' }}>
                    <h2 style={{ fontWeight: 900 }}>WORKSPACE MANAGER LOAD ERROR</h2>
                    <pre style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{error.stack}</pre>
                    <button 
                        onClick={() => { setError(null); setKey(k => k + 1); }} 
                        style={{ padding: '12px 24px', backgroundColor: 'var(--interactive-accent)', color: 'var(--text-on-accent)', border: 'none', fontWeight: 700, borderRadius: '4px', cursor: 'pointer' }}
                    >
                        RETRY PROTOCOL
                    </button>
                </div>
            );
        }

        if (!app) {
            return (
                <div style={{ 
                    backgroundColor: 'var(--background-primary)', 
                    height: '100%', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    color: 'var(--interactive-accent)',
                    fontFamily: 'monospace'
                }}>
                    INITIALIZING_WORKSPACE_MANAGER_PROTOCOL...
                </div>
            );
        }

        const { WorkspaceLayoutViewer, STYLES } = app;
        return <FullTabWrapper WorkspaceLayoutViewer={WorkspaceLayoutViewer} styles={STYLES} />;
    };

    const FullTabWrapper = ({ WorkspaceLayoutViewer, styles }) => {
        const [isFullTab, setIsFullTab] = useState(true);
        const [hijacked, setHijacked] = useState(false);
        const rootRef = useRef(null);

        const FULLTAB_ID = 'fulltab-560-workspacemanager';

        // Layer 1 — CSS suppression
        useEffect(() => {
            if (!isFullTab) return;
            let styleEl = document.getElementById(FULLTAB_ID);
            if (!styleEl) {
                styleEl = document.createElement('style');
                styleEl.id = FULLTAB_ID;
                styleEl.innerHTML = `
                    body > .app-container .status-bar,
                    .status-bar,
                    .inline-title,
                    .view-footer,
                    .workspace-leaf-content-footer,
                    .mod-footer,
                    .embedded-backlinks {
                        display: none !important;
                    }
                    .workspace-leaf-content {
                        padding: 0 !important;
                        margin: 0 !important;
                        border-radius: 0 !important;
                    }
                    .markdown-preview-view,
                    .markdown-preview-section {
                        padding: 0 !important;
                        max-width: 100% !important;
                    }
                    .markdown-preview-sizer {
                        padding: 0 !important;
                        margin: 0 auto !important;
                        min-height: unset !important;
                    }
                `;
                document.head.appendChild(styleEl);
            }
            return () => {
                const el = document.getElementById(FULLTAB_ID);
                if (el) el.remove();
            };
        }, [isFullTab]);

        // Layer 2 — DOM reparenting
        useEffect(() => {
            if (!isFullTab) {
                setHijacked(false);
                return;
            }
            const root = rootRef.current;
            if (!root) return;

            let attempts = 0;
            const hijack = () => {
                try {
                    const leaf = root.closest('.workspace-leaf');
                    const scroller = leaf?.querySelector('.cm-scroller');
                    if (scroller) {
                        scroller.appendChild(root);
                        Object.assign(root.style, {
                            position: 'absolute',
                            top: '0', left: '0',
                            width: '100%', height: '100%',
                            zIndex: '10',
                            display: 'flex',
                            flexDirection: 'column',
                            overflow: 'hidden',
                            visibility: 'visible',
                        });
                        setHijacked(true);
                        return true;
                    }
                } catch (e) { }
                return false;
            };

            if (hijack()) return;

            const poller = setInterval(() => {
                if (hijack() || attempts++ > 100) clearInterval(poller);
            }, 16);

            return () => clearInterval(poller);
        }, [isFullTab]);

        const handleCopyPath = () => {
            try {
                const activeFile = dc.app.workspace.getActiveFile();
                if (activeFile) {
                    navigator.clipboard.writeText(activeFile.path);
                    window.alert(`Path copied: ${activeFile.path}`);
                } else {
                    window.alert("Could not find active file.");
                }
            } catch (e) {
                window.alert("Error copying path.");
            }
        };

        if (isFullTab) {
            return (
                <div 
                    ref={rootRef}
                    style={{
                        width: '100%',
                        height: '100%',
                        visibility: hijacked ? 'visible' : 'hidden',
                    }}
                >
                    <WorkspaceLayoutViewer styles={styles} onExit={() => setIsFullTab(false)} />
                </div>
            );
        }

        return (
            <div style={styles.compactWrapper}>
                <p style={styles.compactText}>Workspace Layout Editor is collapsed.</p>
                <div style={styles.buttonGroup}>
                    <button style={styles.button} onClick={() => setIsFullTab(true)}>
                        <dc.Icon icon="maximize-2" style={{ width: '14px', height: '14px' }} />
                        Show Editor
                    </button>
                    <button style={{...styles.button, ...styles.secondaryButton}} onClick={handleCopyPath}>
                        <dc.Icon icon="search" style={{ width: '14px', height: '14px' }} />
                        Find Codeblock
                    </button>
                </div>
            </div>
        );
    };

    return <SafeRoot />;
}

return { View };
