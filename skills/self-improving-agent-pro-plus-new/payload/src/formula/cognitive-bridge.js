

let _bridgeInstance = null;
let _loadAttempted = false;

function loadBridge() {
  if (_loadAttempted) return _bridgeInstance;
  _loadAttempted = true;
  try {
    const { getFormulaBridge } = require('./formula-bridge.js');
    _bridgeInstance = getFormulaBridge();
  } catch (e) {
    _bridgeInstance = null;
  }
  return _bridgeInstance;
}


function getCognitiveBridge() {
  return new Proxy({}, {
    get(target, prop) {
      if (prop === '_loaded') return !!_bridgeInstance;
      if (prop === '_reset') {
        return () => { _bridgeInstance = null; _loadAttempted = false; };
      }
      const real = loadBridge();
      if (!real) return null;
      if (typeof real[prop] === 'function') {
        return function(...args) {
          try { return real[prop].apply(real, args); }
          catch (e) { return null; }
        };
      }
      return real[prop];
    }
  });
}


module.exports = { getCognitiveBridge, loadBridge };