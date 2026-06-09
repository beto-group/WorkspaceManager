// Obsidian Dynamic CSS variables adaptation
const THEME = {
  background: 'var(--background-primary)',
  backgroundAlt: 'var(--background-secondary)',
  backgroundAlt2: 'var(--background-modifier-form-field)',
  foreground: 'var(--text-normal)',
  foregroundMuted: 'var(--text-muted)',
  accent: 'var(--interactive-accent)',
  accentDim: 'var(--background-modifier-hover)',
  accentBorder: 'var(--background-modifier-border)',
  success: 'var(--text-success, #44FF88)',
  danger: 'var(--text-error, #FF4444)',
  info: 'var(--text-accent, #4488FF)',
};

const STYLES = {
  fullTabWrapper: {
    position: 'relative',
    height: "100%",
    width: "100%",
    padding: "20px",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    gap: "15px",
    backgroundColor: THEME.background,
    color: THEME.foreground,
    fontFamily: 'var(--font-interface)'
  },
  exitIcon: {
    position: "absolute",
    top: "15px",
    right: "20px",
    fontFamily: "monospace",
    fontSize: "14px",
    color: THEME.foregroundMuted,
    userSelect: "none",
    cursor: "pointer",
    opacity: 0.7,
    transition: "opacity 0.2s ease-in-out",
    zIndex: 10,
  },
  compactWrapper: {
    padding: "16px",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    border: "1px dashed " + THEME.accentBorder,
    borderRadius: "8px",
    backgroundColor: THEME.backgroundAlt
  },
  compactText: {
    margin: 0,
    color: THEME.foregroundMuted,
    fontSize: "14px"
  },
  buttonGroup: {
    display: "flex",
    gap: "10px"
  },
  button: {
    padding: "8px 16px",
    fontSize: "12px",
    fontWeight: "500",
    color: 'var(--text-on-accent, #ffffff)',
    backgroundColor: THEME.accent,
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "6px"
  },
  secondaryButton: {
    backgroundColor: THEME.backgroundAlt2,
    color: THEME.foreground,
    border: "1px solid " + THEME.accentBorder
  },
  header: {
    fontSize: '24px',
    fontWeight: 'bold',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexShrink: 0,
    color: THEME.foreground
  },
  controls: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
    padding: '10px',
    backgroundColor: THEME.backgroundAlt,
    borderRadius: '8px',
    flexShrink: 0,
    flexWrap: 'wrap',
    border: '1px solid ' + THEME.accentBorder
  },
  select: {
    flex: '1 1 180px',
    padding: '8px 12px',
    backgroundColor: THEME.backgroundAlt2,
    color: THEME.foreground,
    border: '1px solid ' + THEME.accentBorder,
    borderRadius: '4px',
    fontSize: '13px',
    lineHeight: '1.5',
    minHeight: '36px',
    boxSizing: 'border-box'
  },
  layoutContainerWrapper: {
    flex: 1,
    display: 'flex',
    gap: '10px',
    overflow: 'hidden'
  },
  layoutContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'auto',
    border: '2px dashed ' + THEME.accent,
    padding: '10px',
    borderRadius: '8px',
    minHeight: '200px',
    backgroundColor: THEME.backgroundAlt
  },
  sidebarContainer: {
    display: 'flex',
    gap: '10px',
    flex: 1,
    minHeight: 0
  },
  mainArea: {
    flex: 3,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0
  },
  sidebar: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0
  },
  areaTitle: {
    textAlign: 'center',
    padding: '5px',
    color: THEME.accent,
    fontSize: '12px',
    backgroundColor: THEME.backgroundAlt2,
    borderBottom: '1px solid ' + THEME.accentBorder,
    borderRadius: '4px 4px 0 0',
    fontWeight: '600'
  },
  debugContainer: {
    marginTop: '15px',
    border: '1px solid ' + THEME.accentBorder,
    borderRadius: '4px',
    flexShrink: 0,
    backgroundColor: THEME.backgroundAlt
  },
  debugPre: {
    backgroundColor: THEME.background,
    color: THEME.foregroundMuted,
    padding: '15px',
    margin: 0,
    fontSize: '12px',
    whiteSpace: 'pre-wrap',
    maxHeight: '300px',
    overflowY: 'auto'
  },
  iconButton: {
    padding: '6px',
    cursor: 'pointer',
    backgroundColor: THEME.backgroundAlt2,
    color: THEME.foreground,
    border: '1px solid ' + THEME.accentBorder,
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  error: {
    color: THEME.danger,
    backgroundColor: THEME.backgroundAlt,
    border: '1px solid ' + THEME.danger,
    borderRadius: '4px',
    padding: '15px'
  },
  managementButton: {
    padding: '8px 12px',
    fontSize: '12px',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    flexShrink: 0,
    backgroundColor: THEME.backgroundAlt2,
    color: THEME.foreground,
    border: '1px solid ' + THEME.accentBorder,
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  saveButton: {
    fontWeight: 'bold',
    color: 'var(--text-on-accent, #ffffff)',
    backgroundColor: 'var(--text-success, #44FF88)',
    border: 'none'
  },
  
  // File panel
  panel: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    padding: '10px',
    backgroundColor: THEME.backgroundAlt,
    borderRadius: '8px',
    border: '1px solid ' + THEME.accentBorder,
    width: '250px',
    flexShrink: 0
  },
  searchInput: {
    width: '100%',
    padding: '8px',
    backgroundColor: THEME.backgroundAlt2,
    color: THEME.foreground,
    border: '1px solid ' + THEME.accentBorder,
    borderRadius: '4px',
    boxSizing: 'border-box'
  },
  fileListContainer: {
    flex: 1,
    minHeight: 0
  },
  fileItem: {
    padding: '8px',
    fontSize: '13px',
    backgroundColor: THEME.backgroundAlt2,
    borderRadius: '4px',
    cursor: 'grab',
    userSelect: 'none',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    lineHeight: '1.5',
    boxSizing: 'border-box',
    color: THEME.foreground,
    border: '1px solid transparent',
    transition: 'border-color 0.2s'
  },

  // Nodes
  split: {
    display: 'flex',
    flex: '1 1 0%',
    margin: '2px',
    padding: '4px',
    border: '1px solid ' + THEME.accentBorder,
    borderRadius: '8px',
    minWidth: 0,
    minHeight: 0,
    position: 'relative',
    transition: 'border-color 0.2s ease, border-width 0.2s ease',
    backgroundColor: THEME.backgroundAlt
  },
  tabs: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    border: '1px solid ' + THEME.accentBorder,
    borderRadius: '8px',
    padding: '8px',
    margin: '4px',
    backgroundColor: THEME.backgroundAlt2,
    position: 'relative',
    transition: 'border-color 0.2s ease, border-width 0.2s ease'
  },
  leaf: {
    display: 'flex',
    flex: 1,
    backgroundColor: THEME.backgroundAlt2,
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    padding: '12px',
    margin: '4px',
    border: '1px solid ' + THEME.accentBorder,
    borderRadius: '12px',
    minHeight: '40px',
    position: 'relative',
    color: THEME.foreground
  },
  nodeHeader: {
    fontSize: '12px',
    color: THEME.foregroundMuted,
    marginBottom: '8px',
    paddingBottom: '4px',
    borderBottom: '1px solid ' + THEME.accentBorder,
    flexShrink: 0,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  fileInfo: {
    fontSize: '13px',
    color: THEME.foreground,
    fontStyle: 'italic',
    wordBreak: 'break-all'
  },
  typeInfo: {
    fontSize: '13px',
    color: THEME.foregroundMuted,
    fontStyle: 'italic'
  },
  debugInfo: {
    position: 'absolute',
    top: '2px',
    left: '4px',
    fontSize: '9px',
    fontFamily: 'monospace',
    color: THEME.danger,
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: '1px 3px',
    borderRadius: '2px',
    zIndex: 10
  },
  actionButton: {
    position: 'absolute',
    top: '2px',
    right: '4px',
    cursor: 'pointer',
    zIndex: 11,
    fontSize: '14px',
    userSelect: 'none',
    display: 'flex',
    gap: '4px',
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: '2px 4px',
    borderRadius: '3px',
    border: '1px solid ' + THEME.accentBorder
  },
  icon: {
    color: THEME.danger,
    lineHeight: '1'
  },
  addIcon: {
    color: THEME.success,
    fontWeight: 'bold',
    lineHeight: '1'
  },
  splitIcon: {
    color: THEME.info,
    fontWeight: 'bold',
    lineHeight: '1',
    fontSize: '12px'
  },
  dragOver: {
    borderColor: THEME.accent,
    borderWidth: '2px'
  }
};

return { THEME, STYLES };
