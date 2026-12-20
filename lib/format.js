export function rs(amount) {
  return 'Rs ' + Number(amount || 0).toLocaleString('en-PK');
}
