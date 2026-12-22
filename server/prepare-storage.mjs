import { chownSync, mkdirSync } from 'node:fs';

// A volume mounted at runtime can be owned by root.
if (process.getuid?.() === 0) {
  const nodeUid = 1000;
  const nodeGid = 1000;

  for (const directory of [process.env.DATA_DIR, process.env.UPLOAD_DIR]) {
    mkdirSync(directory, { recursive: true });
    chownSync(directory, nodeUid, nodeGid);
  }

  process.setgroups([nodeGid]);
  process.setgid(nodeGid);
  process.setuid(nodeUid);
}
