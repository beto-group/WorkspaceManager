---
cssclasses:
  - bfv-container
---

```datacorejsx
const activeFile = dc.resolvePath("WORKSPACE MANAGER") || "_RESOURCES/DATACORE/_DONE/WORKSPACE MANAGER/WORKSPACE MANAGER.md";
const folderPath = activeFile.substring(0, activeFile.lastIndexOf('/'));

const { View } = await dc.require(folderPath + "/src/index.jsx");
return await View({ folderPath });
```
