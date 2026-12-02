

const fs = require('../utils/safe-fs');
const path = require('path');
const crypto = require('crypto');


function _resolve(filePath) {
  return path.resolve(String(filePath || ''));
}

function _ensureDir(dirPath) {
  const target = _resolve(dirPath);
  try { fs.mkdirSync(target, { recursive: true }); } catch (e) { /* ignore */ }
  return target;
}



async function exists(filePath) {
  try {
    await fs.promises.access(_resolve(filePath));
    return true;
  } catch {
    return false;
  }
}


async function readFile(filePath, encoding = 'utf8') {
  try {
    return await fs.promises.readFile(_resolve(filePath), encoding);
  } catch (e) {
    return fs.readFileSync(_resolve(filePath), encoding);
  }
}


async function writeFile(filePath, data) {
  const target = _resolve(filePath);
  _ensureDir(path.dirname(target));
  try {
    await fs.promises.writeFile(target, data, 'utf8');
  } catch (e) {
    fs.writeFileSync(target, data, 'utf8');
  }
}


async function atomicWrite(filePath, data) {
  const target = _resolve(filePath);
  const dir = path.dirname(target);
  _ensureDir(dir);
  const tmpPath = target + '.tmp.' + Date.now() + '.' + crypto.randomBytes(4).toString('hex');
  try {
    await fs.promises.writeFile(tmpPath, data, 'utf8');
    await fs.promises.rename(tmpPath, target);
  } catch (e) {
    try { fs.unlinkSync(tmpPath); } catch { /* ignore */ }
    fs.writeFileSync(target, data, 'utf8');
  }
}


async function appendFile(filePath, data) {
  const target = _resolve(filePath);
  _ensureDir(path.dirname(target));
  try {
    await fs.promises.appendFile(target, data, 'utf8');
  } catch (e) {
    fs.appendFileSync(target, data, 'utf8');
  }
}


async function readdir(dirPath, withFileTypes = false) {
  try {
    return await fs.promises.readdir(_resolve(dirPath), { withFileTypes });
  } catch (e) {
    return fs.readdirSync(_resolve(dirPath), { withFileTypes });
  }
}


async function mkdir(dirPath, opts = {}) {
  try {
    await fs.promises.mkdir(_resolve(dirPath), { recursive: true, ...opts });
  } catch (e) {
    fs.mkdirSync(_resolve(dirPath), { recursive: true, ...opts });
  }
}


async function unlink(filePath) {
  try {
    await fs.promises.unlink(_resolve(filePath));
  } catch (e) {
    fs.unlinkSync(_resolve(filePath));
  }
}


async function stat(filePath) {
  try {
    return await fs.promises.stat(_resolve(filePath));
  } catch (e) {
    return fs.statSync(_resolve(filePath));
  }
}



function createReadStream(filePath) {
  return fs.createReadStream(_resolve(filePath));
}


function createWriteStream(filePath) {
  const target = _resolve(filePath);
  _ensureDir(path.dirname(target));
  return fs.createWriteStream(target);
}


async function streamToString(stream) {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}


async function copyFile(src, dest) {
  const source = _resolve(src);
  const target = _resolve(dest);
  _ensureDir(path.dirname(target));
  return new Promise((resolve, reject) => {
    const read = fs.createReadStream(source);
    const write = fs.createWriteStream(target);
    read.pipe(write);
    read.on('error', reject);
    write.on('error', reject);
    write.on('finish', resolve);
  });
}

module.exports = {
  exists,
  readFile,
  writeFile,
  atomicWrite,
  appendFile,
  readdir,
  mkdir,
  unlink,
  stat,
  createReadStream,
  createWriteStream,
  streamToString,
  copyFile,
};
