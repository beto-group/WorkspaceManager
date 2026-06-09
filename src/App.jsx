const { useEffect, useRef, useState, useCallback, useMemo } = dc;

// --- UTILITY FUNCTIONS & HOOKS ---
function findNearestAncestorWithClass(element, className) {
    if (!element) return null;
    let current = element.parentNode;
    while (current) {
        if (current.classList && current.classList.contains(className)) {
            return current;
        }
        current = current.parentNode;
    }
    return null;
}

function findDirectChildByClass(parent, className) {
    if (!parent) return null;
    for (const child of parent.children) {
        if (child.classList && child.classList.contains(className)) {
            return child;
        }
    }
    return null;
}

function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => { setDebouncedValue(value); }, delay);
        return () => { clearTimeout(handler); };
    }, [value, delay]);
    return debouncedValue;
}

// --- CONFIRMATION & DIALOGS ---
function showConfirm(title, message, onConfirm) {
    const result = window.confirm(`${title}\n\n${message}`);
    onConfirm(result);
}

function showNamePrompt(title, placeholder, onSubmit) {
    const result = window.prompt(title, placeholder);
    if (result !== null) {
        const value = result.trim();
        if (value) {
            onSubmit(value);
        }
    }
}

// --- VIRTUALIZED LIST COMPONENT ---
function VirtualizedList({ items, renderItem, itemHeight, containerHeight, styles }) {
    const containerRef = useRef(null);
    const [scrollTop, setScrollTop] = useState(0);

    const onScroll = (e) => setScrollTop(e.currentTarget.scrollTop);

    const startIndex = Math.floor(scrollTop / itemHeight);
    const endIndex = Math.min(
        items.length - 1,
        Math.floor((scrollTop + containerHeight) / itemHeight)
    );

    const visibleItems = useMemo(() => {
        const result = [];
        for (let i = startIndex; i <= endIndex; i++) {
            if (items[i]) {
                result.push(
                    <div key={items[i].path} style={{ position: 'absolute', top: `${i * itemHeight}px`, width: '100%' }}>
                        {renderItem(items[i])}
                    </div>
                );
            }
        }
        return result;
    }, [startIndex, endIndex, items, renderItem, itemHeight]);

    const listContainerStyle = {
        ...styles.fileListContainer,
        overflowY: 'auto',
        position: 'relative',
        height: `${containerHeight}px`
    };

    const listContentStyle = {
        height: `${items.length * itemHeight}px`,
        position: 'relative'
    };

    return (
        <div ref={containerRef} style={listContainerStyle} onScroll={onScroll}>
            <div style={listContentStyle}>
                {visibleItems}
            </div>
        </div>
    );
}

// --- FILE SEARCH PANEL COMPONENT ---
function FileSearchPanel({ allFiles, searchTerm, setSearchTerm, onFileDragStart, debouncedSearchTerm, styles }) {
    const ITEM_HEIGHT = 34;
    const containerRef = useRef(null);
    const [containerHeight, setContainerHeight] = useState(300);

    useEffect(() => {
        const resizeObserver = new ResizeObserver(entries => {
            if (entries[0]) {
                setContainerHeight(entries[0].target.clientHeight);
            }
        });
        if (containerRef.current) {
            setContainerHeight(containerRef.current.clientHeight);
            resizeObserver.observe(containerRef.current);
        }
        return () => resizeObserver.disconnect();
    }, []);

    const filteredFiles = useMemo(() => {
        if (!debouncedSearchTerm) return allFiles;
        const lowerCaseSearchTerm = debouncedSearchTerm.toLowerCase();
        return allFiles.filter(file => file.path.toLowerCase().includes(lowerCaseSearchTerm));
    }, [allFiles, debouncedSearchTerm]);

    const renderFileItem = useCallback((file) => (
        <div 
            style={styles.fileItem} 
            draggable="true" 
            onDragStart={(e) => onFileDragStart(e, file.path)} 
            title={file.path}
        >
            {file.name}
        </div>
    ), [onFileDragStart, styles.fileItem]);

    return (
        <div style={styles.panel}>
            <input 
                type="text" 
                style={styles.searchInput} 
                placeholder="Search files..." 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
            />
            <div ref={containerRef} style={styles.fileListContainer}>
                {containerHeight > 0 && (
                    <VirtualizedList 
                        items={filteredFiles} 
                        renderItem={renderFileItem} 
                        itemHeight={ITEM_HEIGHT} 
                        containerHeight={containerHeight} 
                        styles={styles}
                    />
                )}
            </div>
        </div>
    );
}

// --- RECURSIVE LAYOUT RENDERER COMPONENT ---
function LayoutNode({ node, isDebugVisible, depth = 0, onDelete, onDrop, onAddNode, onSplit, dragOverId, setDragOverId, styles }) {
    if (!node || typeof node !== 'object') return null;
    
    const isDroppableContainer = node.type === 'split' || node.type === 'tabs';
    
    const { type, children, state, direction, id } = node;

    const handleDelete = (e) => { e.stopPropagation(); onDelete(id); };
    const handleAdd = (e) => { e.stopPropagation(); onAddNode(id); };
    const handleSplit = (e, dir) => { e.stopPropagation(); onSplit(id, dir); };
    const handleDragStart = (e) => { e.stopPropagation(); e.dataTransfer.setData('application/node-id', id); e.dataTransfer.effectAllowed = 'move'; };
    const handleDragOver = (e) => { if (isDroppableContainer) { e.preventDefault(); e.stopPropagation(); setDragOverId(id); } };
    const handleDragLeave = (e) => { e.stopPropagation(); setDragOverId(null); };
    const handleDrop = (e) => { if (isDroppableContainer) { e.preventDefault(); e.stopPropagation(); onDrop(e, id); setDragOverId(null); }};

    const wrapperProps = { onDragOver: handleDragOver, onDragLeave: handleDragLeave, onDrop: handleDrop };

    switch (type) {
        case 'split': {
            const splitStyle = { 
                ...styles.split, 
                flexDirection: direction === 'horizontal' ? 'column' : 'row', 
                ...(dragOverId === id ? styles.dragOver : {}) 
            };
            return (
                <div style={splitStyle} {...wrapperProps} draggable="true" onDragStart={handleDragStart}>
                    {isDebugVisible && <div style={styles.debugInfo}>{`type: ${type}, dir: ${direction}`}</div>}
                    <div style={styles.actionButton}>
                        <span style={styles.addIcon} onClick={handleAdd} title="Add New Pane Here">
                            <dc.Icon icon="plus" style={{ width: '12px', height: '12px' }} />
                        </span>
                        <span style={styles.icon} onClick={handleDelete} title="Delete Split">
                            <dc.Icon icon="x" style={{ width: '12px', height: '12px' }} />
                        </span>
                    </div>
                    {(children || []).map((child) => (
                        <LayoutNode 
                            key={child.id} 
                            {...{node: child, isDebugVisible, depth: depth + 1, onDelete, onDrop, onAddNode, onSplit, dragOverId, setDragOverId, styles}} 
                        />
                    ))}
                </div>
            );
        }
        case 'tabs': {
            const tabStyle = { 
                ...styles.tabs, 
                ...(dragOverId === id ? styles.dragOver : {}) 
            };
            return (
                <div style={tabStyle} {...wrapperProps} draggable="true" onDragStart={handleDragStart}>
                    {isDebugVisible && <div style={styles.debugInfo}>{`type: ${type}`}</div>}
                    <div style={styles.nodeHeader}>
                        <span>Tab Group</span>
                        <div style={{display:'flex', gap: '8px', alignItems: 'center'}}>
                            <span style={styles.splitIcon} onClick={(e) => handleSplit(e, 'vertical')} title="Split Vertical">
                                <dc.Icon icon="separator-vertical" style={{ width: '12px', height: '12px' }} />
                            </span>
                            <span style={styles.splitIcon} onClick={(e) => handleSplit(e, 'horizontal')} title="Split Horizontal">
                                <dc.Icon icon="separator-horizontal" style={{ width: '12px', height: '12px' }} />
                            </span>
                            <span style={styles.addIcon} onClick={handleAdd} title="Add New Pane Here">
                                <dc.Icon icon="plus" style={{ width: '12px', height: '12px' }} />
                            </span>
                            <span style={styles.icon} onClick={handleDelete} title="Delete Tab Group">
                                <dc.Icon icon="x" style={{ width: '12px', height: '12px' }} />
                            </span>
                        </div>
                    </div>
                    {(children || []).map((leaf) => (
                        <LayoutNode 
                            key={leaf.id} 
                            {...{node: leaf, isDebugVisible, depth: depth + 1, onDelete, onDrop, onAddNode, onSplit, dragOverId, setDragOverId, styles}} 
                        />
                    ))}
                </div>
            );
        }
        case 'leaf': {
            const leafContent = state?.state?.file ? (
                <span style={styles.fileInfo}>{state.state.file.split('/').pop()}</span>
            ) : (
                <span style={styles.typeInfo}>{state?.type || 'Empty Pane'}</span>
            );
            return (
                <div 
                    style={styles.leaf} 
                    title={state?.state?.file || state?.type} 
                    draggable="true" 
                    onDragStart={handleDragStart}
                >
                    {isDebugVisible && <div style={styles.debugInfo}>{`type: ${type}`}</div>}
                    <div style={styles.actionButton}>
                        <span style={styles.icon} onClick={handleDelete} title="Delete Pane">
                            <dc.Icon icon="x" style={{ width: '12px', height: '12px' }} />
                        </span>
                    </div>
                    {leafContent}
                </div>
            );
        }
        default:
            if (children && Array.isArray(children)) {
                return children.map((child) => (
                    <LayoutNode 
                        key={child.id} 
                        {...{node: child, isDebugVisible, depth: depth + 1, onDelete, onDrop, onAddNode, onSplit, dragOverId, setDragOverId, styles}} 
                    />
                ));
            }
            return null;
    }
}

// --- MAIN WORKSPACE EDITOR COMPONENT ---
function WorkspaceLayoutViewer({ styles, onExit }) {
  const [layout, setLayout] = useState(null);
  const [savedWorkspaces, setSavedWorkspaces] = useState([]);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState('');
  const [allFiles, setAllFiles] = useState([]);
  const [isFilePanelVisible, setIsFilePanelVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 200);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDebugVisible, setIsDebugVisible] = useState(false);
  const [dragOverId, setDragOverId] = useState(null);
  
  const getPlugin = () => { 
      const plugin = dc.app.internalPlugins.plugins['workspaces']?.instance; 
      if (!plugin) throw new Error("The 'Workspaces' core plugin could not be accessed."); 
      return plugin; 
  };
  
  const loadWorkspaceList = useCallback(() => {
    setIsLoading(true); 
    setError(null);
    try {
        const plugin = getPlugin();
        const savedData = plugin.workspaces || {};
        const workspaceIds = Object.keys(savedData);
        setSavedWorkspaces(workspaceIds.map(id => ({ id, name: id })));
        if (!selectedWorkspaceId || !workspaceIds.includes(selectedWorkspaceId)) {
            const newSelection = plugin.activeWorkspace && workspaceIds.includes(plugin.activeWorkspace) ? plugin.activeWorkspace : (workspaceIds[0] || '');
            setSelectedWorkspaceId(newSelection);
        }
    } catch (e) { 
        setError(e.message); 
    } finally { 
        setIsLoading(false); 
    }
  }, [selectedWorkspaceId]);

  useEffect(() => {
    const files = dc.app.vault.getMarkdownFiles();
    setAllFiles(files);
    loadWorkspaceList();
  }, [loadWorkspaceList]);

  useEffect(() => {
    if (!selectedWorkspaceId) { setLayout(null); return; }
    try {
        const plugin = getPlugin();
        const rawLayout = JSON.parse(JSON.stringify(plugin.workspaces[selectedWorkspaceId] || null));
        const addIds = (node, prefix = 'node') => { 
            if (!node || typeof node !== 'object') return node; 
            node.id = `${prefix}-${Math.random().toString(36).substr(2, 9)}`; 
            if (node.children) { 
                node.children = node.children.map((child, index) => addIds(child, `${node.id}-${index}`)); 
            } 
            return node; 
        };
        if (rawLayout) { 
            if (rawLayout.main) rawLayout.main = addIds(rawLayout.main, 'main'); 
            if (rawLayout.left) rawLayout.left = addIds(rawLayout.left, 'left'); 
            if (rawLayout.right) rawLayout.right = addIds(rawLayout.right, 'right'); 
        }
        setLayout(rawLayout);
    } catch (e) { 
        setError(`Could not load layout for "${selectedWorkspaceId}".`); 
        setLayout(null); 
    }
  }, [selectedWorkspaceId]);
    
  const handleSaveWorkspace = async () => {
    if (!selectedWorkspaceId || !layout) { window.alert('No workspace selected or layout is empty.'); return; }
    try {
        const plugin = getPlugin();
        const stripIds = (node) => { 
            if (!node || typeof node !== 'object') return node; 
            const { id, ...rest } = node; 
            if (rest.children) { 
                rest.children = rest.children.map(stripIds); 
            } 
            return rest; 
        };
        const cleanLayout = JSON.parse(JSON.stringify(layout));
        const finalLayout = { 
            main: cleanLayout.main ? stripIds(cleanLayout.main) : undefined, 
            left: cleanLayout.left ? stripIds(cleanLayout.left) : undefined, 
            right: cleanLayout.right ? stripIds(cleanLayout.right) : undefined, 
        };
        plugin.workspaces[selectedWorkspaceId] = finalLayout;
        await plugin.saveData(plugin.workspaces);
        window.alert(`Workspace '${selectedWorkspaceId}' saved successfully!`);
    } catch (e) { 
        setError(`Failed to save workspace: ${e.message}`); 
        window.alert(`Error saving workspace. See console for details.`); 
    }
  };

  const handleAddNewWorkspace = () => {
    showNamePrompt("Create New Workspace", "Enter workspace name...", async (name) => {
        if (!name) return;
        try {
            const plugin = getPlugin();
            if (plugin.workspaces[name]) { window.alert(`Workspace "${name}" already exists.`); return; }
            
            const newLayout = {
                main: { type: 'tabs', id: `main-${Math.random().toString(36).substr(2, 9)}`, children: [{ type: 'leaf', id: `leaf-${Math.random().toString(36).substr(2, 9)}`, state: { type: 'empty', state: {} } }] },
                left: { type: 'tabs', id: `left-${Math.random().toString(36).substr(2, 9)}`, children: [{ type: 'leaf', id: `leaf-${Math.random().toString(36).substr(2, 9)}`, state: { type: 'empty', state: {} } }] },
                right: { type: 'tabs', id: `right-${Math.random().toString(36).substr(2, 9)}`, children: [{ type: 'leaf', id: `leaf-${Math.random().toString(36).substr(2, 9)}`, state: { type: 'empty', state: {} } }] }
            };

            plugin.workspaces[name] = newLayout;
            await plugin.saveData(plugin.workspaces);
            window.alert(`Workspace '${name}' created.`);
            loadWorkspaceList();
            setSelectedWorkspaceId(name);
        } catch (e) { 
            setError(`Failed to create workspace: ${e.message}`); 
        }
    });
  };
    
  const handleDeleteWorkspace = () => {
    if (!selectedWorkspaceId) return;
    showConfirm("Delete Workspace", `Are you sure you want to permanently delete "${selectedWorkspaceId}"?`, async (confirmed) => {
        if (!confirmed) return;
        try {
            const plugin = getPlugin();
            delete plugin.workspaces[selectedWorkspaceId];
            await plugin.saveData(plugin.workspaces);
            window.alert(`Workspace '${selectedWorkspaceId}' deleted.`);
            setSelectedWorkspaceId('');
            loadWorkspaceList();
        } catch (e) { 
            setError(`Failed to delete workspace: ${e.message}`); 
        }
    });
  };

  const handleDeleteNode = useCallback((nodeId) => {
    const removeNodeRecursively = (root) => {
        if (!root) return null;
        if (root.id === nodeId) return null;
        if (!root.children) return root;
        
        let newChildren = root.children.map(removeNodeRecursively).filter(Boolean);
        if (root.type === 'split' && newChildren.length === 1) {
            return newChildren[0];
        }
        return { ...root, children: newChildren };
    };

    setLayout(prev => {
        const newLayout = JSON.parse(JSON.stringify(prev));
        if (newLayout.main) newLayout.main = removeNodeRecursively(newLayout.main);
        if (newLayout.left) newLayout.left = removeNodeRecursively(newLayout.left);
        if (newLayout.right) newLayout.right = removeNodeRecursively(newLayout.right);

        if (!newLayout.main) delete newLayout.main;
        if (!newLayout.left) delete newLayout.left;
        if (!newLayout.right) delete newLayout.right;

        return newLayout;
    });
  }, []);

  const handleAddNode = useCallback((parentId) => {
    const newNode = { type: 'leaf', state: { type: 'empty', state: {} }, id: `leaf-${Math.random().toString(36).substr(2, 9)}` };
    const addRecursively = (root) => { 
        if (!root) return null; 
        if (root.id === parentId) { 
            if (!root.children) root.children = []; 
            root.children.push(newNode); 
            return root; 
        } 
        if (root.children) { 
            root.children = root.children.map(addRecursively); 
        } 
        return root; 
    };
    setLayout(prev => { 
        const newLayout = JSON.parse(JSON.stringify(prev)); 
        if (newLayout.main) addRecursively(newLayout.main); 
        if (newLayout.left) addRecursively(newLayout.left); 
        if (newLayout.right) addRecursively(newLayout.right); 
        return newLayout; 
    });
  }, []);

  const handleSplitNode = useCallback((nodeId, direction) => {
    setLayout(prev => {
        const newLayout = JSON.parse(JSON.stringify(prev));
        let foundAndReplaced = false;
        const findAndReplace = (parent) => {
            if (!parent || !parent.children || foundAndReplaced) return parent;
            const childIndex = parent.children.findIndex(c => c.id === nodeId);
            if (childIndex > -1) {
                const originalNode = parent.children[childIndex];
                const newEmptyNode = { type: 'leaf', state: { type: 'empty', state: {} }, id: `leaf-${Math.random().toString(36).substr(2, 9)}` };
                const newSplitNode = { type: 'split', direction: direction, id: `split-${Math.random().toString(36).substr(2, 9)}`, children: [ originalNode, newEmptyNode ] };
                parent.children[childIndex] = newSplitNode;
                foundAndReplaced = true;
            } else { 
                parent.children.forEach(findAndReplace); 
            }
            return parent;
        };
        const processRoot = (root) => {
            if (!root) return null;
            if (root.id === nodeId) {
                 const newEmptyNode = { type: 'leaf', state: { type: 'empty', state: {} }, id: `leaf-${Math.random().toString(36).substr(2, 9)}` };
                 foundAndReplaced = true;
                 return { type: 'split', direction: direction, id: `split-${Math.random().toString(36).substr(2, 9)}`, children: [ root, newEmptyNode ] };
            }
            return findAndReplace(root);
        };
        if (newLayout.main) newLayout.main = processRoot(newLayout.main);
        if (!foundAndReplaced && newLayout.left) newLayout.left = processRoot(newLayout.left);
        if (!foundAndReplaced && newLayout.right) newLayout.right = processRoot(newLayout.right);
        return newLayout;
    });
  }, []);

  const handleDrop = useCallback((event, targetNodeId) => {
    const draggedNodeId = event.dataTransfer.getData('application/node-id');
    const draggedFilePath = event.dataTransfer.getData('application/file-path');
    if (draggedNodeId && draggedNodeId !== targetNodeId) {
        setLayout(prevLayout => {
            const newLayout = JSON.parse(JSON.stringify(prevLayout)); 
            let draggedNode = null;
            const findAndRemove = (parent) => { 
                if (!parent || !parent.children) return false; 
                const index = parent.children.findIndex(child => child.id === draggedNodeId); 
                if (index !== -1) { 
                    [draggedNode] = parent.children.splice(index, 1); 
                    if (parent.type === 'split' && parent.children.length === 1) { 
                        return parent.children[0]; 
                    } 
                    return true; 
                } 
                for (let i = 0; i < parent.children.length; i++) { 
                    const result = findAndRemove(parent.children[i]); 
                    if (result === true) return true; 
                    if (result) { 
                        parent.children[i] = result; 
                        return true; 
                    } 
                } 
                return false; 
            };
            const findAndAdd = (parent) => { 
                if (parent.id === targetNodeId) { 
                    if (!parent.children) parent.children = []; 
                    parent.children.push(draggedNode); 
                    return true; 
                } 
                if (!parent.children) return false; 
                return parent.children.some(findAndAdd); 
            };
            const roots = ['main', 'left', 'right'].filter(k => newLayout[k]);
            for (const rootKey of roots) { if (findAndRemove(newLayout[rootKey])) break; }
            for (const rootKey of roots) { if (findAndAdd(newLayout[rootKey])) break; }
            return newLayout;
        });
    } else if (draggedFilePath) {
        const newFileNode = { type: 'leaf', id: `leaf-${Math.random().toString(36).substr(2, 9)}`, state: { type: 'markdown', state: { file: draggedFilePath, mode: 'source', backlink: false } } };
        const addRecursively = (root) => { 
            if (!root) return null; 
            if (root.id === targetNodeId) { 
                if (!root.children) root.children = []; 
                root.children.push(newFileNode); 
                return root; 
            } 
            if (root.children) { 
                root.children = root.children.map(addRecursively); 
            } 
            return root; 
        };
        setLayout(prev => { 
            const newLayout = JSON.parse(JSON.stringify(prev)); 
            if (newLayout.main) addRecursively(newLayout.main); 
            if (newLayout.left) addRecursively(newLayout.left); 
            if (newLayout.right) addRecursively(newLayout.right); 
            return newLayout; 
        });
    }
  }, []);
    
  const handleAddSidebar = (side) => {
      setLayout(prev => { 
          if (prev[side]) return prev; 
          const newSidebar = { type: 'tabs', id: `${side}-${Math.random().toString(36).substr(2, 9)}`, children: [{ type: 'leaf', state: { type: 'empty', state: {} }, id: `leaf-${Math.random().toString(36).substr(2, 9)}` }] }; 
          return { ...prev, [side]: newSidebar }; 
      });
  };
    
  const onFileDragStart = (e, filePath) => {
      e.dataTransfer.setData('application/file-path', filePath);
      e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div style={styles.fullTabWrapper}>
      {onExit && (
        <span 
          style={styles.exitIcon} 
          title="Exit Full Tab" 
          onClick={(e) => { e.stopPropagation(); onExit(); }}
        >
          &lt;/&gt;
        </span>
      )}
      <div style={styles.header}>
          <span>Workspace Editor</span>
          <div style={{display: 'flex', gap: '8px'}}>
              <button style={styles.iconButton} onClick={() => setIsFilePanelVisible(p => !p)} title="Toggle File Search">
                  <dc.Icon icon="search" style={{ width: '16px', height: '16px' }} />
              </button>
              <button style={styles.iconButton} onClick={loadWorkspaceList} title="Reload Workspaces">
                  <dc.Icon icon="refresh-cw" style={{ width: '16px', height: '16px' }} />
              </button>
              <button style={styles.iconButton} onClick={() => setIsDebugVisible(p => !p)} title="Toggle Debug View">
                  <dc.Icon icon="bug" style={{ width: '16px', height: '16px' }} />
              </button>
          </div>
      </div>
      {error && <p style={styles.error}><strong>Error:</strong> {error}</p>}
      <div style={styles.controls}>
          <select 
              value={selectedWorkspaceId} 
              onChange={(e) => setSelectedWorkspaceId(e.target.value)} 
              style={styles.select} 
              disabled={isLoading}
          >
              <option value="">-- Select a Workspace --</option>
              {savedWorkspaces.map(ws => <option key={ws.id} value={ws.id}>{ws.name}</option>)}
          </select>
          <button style={styles.managementButton} onClick={handleDeleteWorkspace} disabled={!selectedWorkspaceId}>
              <dc.Icon icon="trash-2" style={{ width: '14px', height: '14px' }} />Delete
          </button>
          <button style={styles.managementButton} onClick={handleAddNewWorkspace}>
              <dc.Icon icon="plus" style={{ width: '14px', height: '14px' }} />New
          </button>
          {!layout?.left && (
              <button style={styles.managementButton} onClick={() => handleAddSidebar('left')} disabled={!selectedWorkspaceId}>
                  <dc.Icon icon="panel-left" style={{ width: '14px', height: '14px' }} />Add Left Sidebar
              </button>
          )}
          {!layout?.right && (
              <button style={styles.managementButton} onClick={() => handleAddSidebar('right')} disabled={!selectedWorkspaceId}>
                  <dc.Icon icon="panel-right" style={{ width: '14px', height: '14px' }} />Add Right Sidebar
              </button>
          )}
          <button 
              style={{...styles.managementButton, ...styles.saveButton, marginLeft: 'auto'}} 
              onClick={handleSaveWorkspace} 
              disabled={!selectedWorkspaceId}
          >
              <dc.Icon icon="save" style={{ width: '14px', height: '14px' }} />Save Changes
          </button>
      </div>
      <div style={styles.layoutContainerWrapper}>
          <div style={styles.layoutContainer}>
              {layout ? (
                  <div style={styles.sidebarContainer}>
                      {layout.left && (
                          <div style={styles.sidebar}>
                              <div style={styles.areaTitle}>Left Sidebar</div>
                              <LayoutNode {...{node: layout.left, isDebugVisible, onDelete: handleDeleteNode, onDrop: handleDrop, onAddNode: handleAddNode, onSplit: handleSplitNode, dragOverId, setDragOverId, styles}} />
                          </div>
                      )}
                      {layout.main && (
                          <div style={styles.mainArea}>
                              <div style={styles.areaTitle}>Main Area</div>
                              <LayoutNode {...{node: layout.main, isDebugVisible, onDelete: handleDeleteNode, onDrop: handleDrop, onAddNode: handleAddNode, onSplit: handleSplitNode, dragOverId, setDragOverId, styles}} />
                          </div>
                      )}
                      {layout.right && (
                          <div style={styles.sidebar}>
                              <div style={styles.areaTitle}>Right Sidebar</div>
                              <LayoutNode {...{node: layout.right, isDebugVisible, onDelete: handleDeleteNode, onDrop: handleDrop, onAddNode: handleAddNode, onSplit: handleSplitNode, dragOverId, setDragOverId, styles}} />
                          </div>
                      )}
                  </div>
              ) : <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>Select or create a workspace to begin.</p>}
          </div>
          {isFilePanelVisible && (
              <FileSearchPanel {...{allFiles, searchTerm, setSearchTerm, onFileDragStart, debouncedSearchTerm, styles}} />
          )}
      </div>
      {isDebugVisible && layout && (
          <div style={styles.debugContainer}>
              <pre style={styles.debugPre}>{JSON.stringify(layout, null, 2)}</pre>
          </div>
      )}
    </div>
  );
}

return { WorkspaceLayoutViewer };
