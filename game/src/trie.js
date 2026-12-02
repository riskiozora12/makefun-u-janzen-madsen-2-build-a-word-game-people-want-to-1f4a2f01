// WISP — Don't Finish the Word.
// trie.js: a prefix tree over the game's word list. Every question the
// game asks about a fragment — is it a word, is it the start of a word,
// how many words could it still become, which letters are safe to play —
// is answered here, in one walk down the tree.

// One node of the tree. `children` maps a letter to the node below it,
// `isWord` marks the end of a real word, and `wordsBelow` counts every
// real word in the subtree, the node itself included.
function makeNode() {
  return { children: new Map(), isWord: false, wordsBelow: 0 };
}

// Build a trie from an array of uppercase words.
export function buildTrie(words) {
  const root = makeNode();
  for (const word of words) {
    let node = root;
    node.wordsBelow += 1;
    for (const letter of word) {
      if (!node.children.has(letter)) node.children.set(letter, makeNode());
      node = node.children.get(letter);
      node.wordsBelow += 1;
    }
    node.isWord = true;
  }
  return root;
}

// Walk to the node for a fragment, or null when no word starts that way.
export function nodeFor(root, fragment) {
  let node = root;
  for (const letter of fragment) {
    node = node.children.get(letter);
    if (!node) return null;
  }
  return node;
}

// Is this fragment a complete real word?
export function isWord(root, fragment) {
  const node = nodeFor(root, fragment);
  return node !== null && node.isWord;
}

// Could this fragment still become a real word?
export function isPrefix(root, fragment) {
  return nodeFor(root, fragment) !== null;
}

// How many real words could this fragment still become?
export function completions(root, fragment) {
  const node = nodeFor(root, fragment);
  return node === null ? 0 : node.wordsBelow;
}

// Letters that keep the fragment a valid start of a word, including a
// letter that would complete a word. Sorted A to Z.
export function continuingLetters(root, fragment) {
  const node = nodeFor(root, fragment);
  if (!node) return [];
  return [...node.children.keys()].sort();
}

// Letters that keep the fragment valid WITHOUT completing a word — the
// safe moves. Sorted A to Z.
export function safeLetters(root, fragment) {
  const node = nodeFor(root, fragment);
  if (!node) return [];
  const safe = [];
  for (const letter of [...node.children.keys()].sort()) {
    const child = node.children.get(letter);
    if (!child.isWord) safe.push(letter);
  }
  return safe;
}

// The longest word this fragment could still become, or null.
export function longestCompletion(root, fragment) {
  const node = nodeFor(root, fragment);
  if (!node) return null;
  let best = null;
  const walk = (current, path) => {
    if (current.isWord && (!best || path.length > best.length)) best = path;
    for (const letter of [...current.children.keys()].sort()) {
      walk(current.children.get(letter), path + letter);
    }
  };
  walk(node, fragment);
  return best;
}
