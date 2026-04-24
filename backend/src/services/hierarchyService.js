const { isValid } = require("../utils/validator");

function processData(data) {
  const validEdges = [];
  const invalid_entries = [];
  const duplicate_edges = [];
  const seen = new Set();

  data.forEach((item) => {
    const str = item.trim();

    if (!isValid(str)) {
      invalid_entries.push(item);
      return;
    }

    if (seen.has(str)) {
      if (!duplicate_edges.includes(str)) {
        duplicate_edges.push(str);
      }
      return;
    }

    seen.add(str);
    validEdges.push(str);
  });

  const graph = {};
  const childSet = new Set();
  const childToParent = {};

  validEdges.forEach((edge) => {
    const [parent, child] = edge.split("->");

    if (childToParent[child] !== undefined) {
      return;
    }

    if (!graph[parent]) graph[parent] = [];
    graph[parent].push(child);
    childToParent[child] = parent;

    childSet.add(child);
  });

  const allNodes = new Set();
  validEdges.forEach((edge) => {
    const [p, c] = edge.split("->");
    allNodes.add(p);
    allNodes.add(c);
  });

  const roots = [...allNodes].filter((n) => !childSet.has(n));

  const visited = new Set();
  const hierarchies = [];
  let total_cycles = 0;

  function buildTree(node, path = new Set()) {
    if (path.has(node)) return { cycle: true };

    path.add(node);

    const children = graph[node] || [];
    let subtree = {};
    let maxDepth = 1;

    for (let child of children) {
      const result = buildTree(child, new Set(path));

      if (result.cycle) return { cycle: true };

      subtree[child] = result.tree;
      maxDepth = Math.max(maxDepth, result.depth + 1);
    }

    return { tree: subtree, depth: maxDepth };
  }

  function getCycleRoot(nodes) {
    return [...nodes].sort()[0];
  }

  const processed = new Set();

  allNodes.forEach((node) => {
    if (processed.has(node)) return;

    const stack = [node];
    const component = new Set();

    while (stack.length) {
      const curr = stack.pop();
      if (component.has(curr)) continue;
      component.add(curr);

      (graph[curr] || []).forEach((c) => stack.push(c));
      validEdges.forEach((e) => {
        const [p, c] = e.split("->");
        if (c === curr) stack.push(p);
      });
    }

    component.forEach((n) => processed.add(n));

    const compRoots = [...component].filter((n) => !childSet.has(n));

    let root = compRoots.length ? compRoots.sort()[0] : [...component].sort()[0];

    const result = buildTree(root);

    if (result.cycle) {
      total_cycles++;
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true
      });
    } else {
      hierarchies.push({
        root,
        tree: { [root]: result.tree },
        depth: result.depth
      });
    }
  });

  const validTrees = hierarchies.filter((h) => !h.has_cycle);

  let largest_tree_root = "";
  let maxDepth = 0;

  validTrees.forEach((t) => {
    if (
      t.depth > maxDepth ||
      (t.depth === maxDepth && t.root < largest_tree_root)
    ) {
      maxDepth = t.depth;
      largest_tree_root = t.root;
    }
  });

  return {
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: {
      total_trees: validTrees.length,
      total_cycles,
      largest_tree_root
    }
  };
}

module.exports = { processData };