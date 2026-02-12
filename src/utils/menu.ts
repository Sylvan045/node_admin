// 构建菜单树
export function buildMenuTree(menus: any[], parentId = 0): any[] {
  const tree: any[] = [];

  for (const menu of menus) {
    if (menu.parentId === parentId) {
      const children = buildMenuTree(menus, menu.id);
      if (children.length > 0) {
        menu.children = children;
      } else {
        menu.children = [];
      }
      tree.push(menu);
    }
  }

  return tree;
}