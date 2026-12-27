export function localHosts(port) {
  return new Set(['127.0.0.1:' + port, 'localhost:' + port]);
}

export function isLocalHost(header, port) {
  return localHosts(port).has(header);
}

export function isLocalOrigin(origin, host, port) {
  return isLocalHost(host, port) && origin === 'http://' + host;
}
