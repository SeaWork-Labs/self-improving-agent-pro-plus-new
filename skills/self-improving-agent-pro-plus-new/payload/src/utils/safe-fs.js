

const fs = require('fs');
const path = require('path');
const { guardPath } = require('../core/path-guard.js');

const GUARD_MODE = process.env.HEARTFLOW_PATH_GUARD || 'warn';


function _check(filePath) {
  const absPath = path.resolve(filePath);
  const result = guardPath(absPath);
  if (!result.safe) {
    const msg = `[SAFE-FS] 路径越界: ${result.reason} (${absPath})`;
    if (GUARD_MODE === 'enforce') {
      throw new Error(msg);
    }
    if (GUARD_MODE === 'warn') {
      console.warn(msg);
    }
  }
  return result;
}


function safeWriteFileSync(filePath, data, options) {
  _check(filePath);
  return fs.writeFileSync(filePath, data, options);
}

function safeAppendFileSync(filePath, data, options) {
  _check(filePath);
  return fs.appendFileSync(filePath, data, options);
}

function safeMkdirSync(filePath, options) {
  _check(filePath);
  return fs.mkdirSync(filePath, options);
}

function safeMkdirSyncRecursive(dirPath, options) {
  _check(dirPath);
  return fs.mkdirSync(dirPath, { recursive: true, ...options });
}

function safeCopyFileSync(src, dest, mode) {
  _check(src);
  _check(dest);
  return fs.copyFileSync(src, dest, mode);
}

function safeUnlinkSync(filePath) {
  _check(filePath);
  return fs.unlinkSync(filePath);
}

function safeRenameSync(oldPath, newPath) {
  _check(oldPath);
  _check(newPath);
  return fs.renameSync(oldPath, newPath);
}

function safeChmodSync(path, mode) {
  _check(path);
  return fs.chmodSync(path, mode);
}


function safeReadFileSync(filePath, options) {
  const result = _check(filePath);
  if (!result.safe && GUARD_MODE === 'enforce') {
    throw new Error(`[SAFE-FS] 拒绝读取越界路径: ${path.resolve(filePath)}`);
  }
  return fs.readFileSync(filePath, options);
}

function safeReaddirSync(filePath, options) {
  const result = _check(filePath);
  if (!result.safe && GUARD_MODE === 'enforce') {
    throw new Error(`[SAFE-FS] 拒绝读取越界目录: ${path.resolve(filePath)}`);
  }
  return fs.readdirSync(filePath, options);
}

function safeExistsSync(filePath) {
  try { _check(filePath); } catch(e) { return false; }
  return fs.existsSync(filePath);
}

function safeStatSync(filePath) {
  _check(filePath);
  return fs.statSync(filePath);
}


const safeFs = {
  writeFileSync: safeWriteFileSync,
  appendFileSync: safeAppendFileSync,
  mkdirSync: safeMkdirSync,
  copyFileSync: safeCopyFileSync,
  unlinkSync: safeUnlinkSync,
  renameSync: safeRenameSync,
  chmodSync: safeChmodSync,
  readFileSync: safeReadFileSync,
  readdirSync: safeReaddirSync,
  existsSync: safeExistsSync,
  statSync: safeStatSync,
  path,
  guardPath,
  _check,
  _raw: fs,
};

const fsMethods = new Set(Object.keys(safeFs));
Object.getOwnPropertyNames(fs).forEach(method => {
  if (!fsMethods.has(method) && typeof fs[method] === 'function') {
    safeFs[method] = fs[method].bind(fs);
  }
});

module.exports = safeFs;
module.exports.safeWriteFileSync = safeWriteFileSync;
module.exports.safeAppendFileSync = safeAppendFileSync;
module.exports.guardPath = guardPath;
module.exports._check = _check;
module.exports._raw = fs;
module.exports.default = safeFs;