// Items in a fight (v0.22.1 security fix).
// A fight copies the inventory when it starts, and items are only taken away when it ends. Before an item is used,
// check the ninja still owns it: otherwise someone could sell or list their pills mid-fight and then use them for free.
export async function checkItem(admin: any, unit: any, item: string) {
  if (!unit || !unit.uid) return;
  const { data } = await admin.from('characters').select('items').eq('user_id', unit.uid).single();
  const have = Math.max(0, Number((data && data.items && data.items[item]) || 0));
  const used = Number((unit.usedItems && unit.usedItems[item]) || 0);
  const left = Math.max(0, have - used);
  if (unit.items) unit.items[item] = Math.min(Number(unit.items[item] || 0), left);
  if (left < 1) throw new Error('You no longer have that item.');
}
