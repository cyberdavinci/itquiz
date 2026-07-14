let _nextId = 0;

export function generateId(prefix = "gen") {
  _nextId += 1;
  return `${prefix}_${Date.now().toString(36)}_${_nextId.toString(36)}`;
}

export function generateInviteCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let out = "";
  for (let i = 0; i < 10; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out.match(/.{1,5}/g)?.join("-") ?? out;
}
