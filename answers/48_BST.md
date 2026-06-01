# 48. Деревья двоичного поиска

**Дисциплина:** Методы программирования [КИТ]

## Определение

**Двоичное дерево поиска (BST — Binary Search Tree)** — бинарное дерево, для каждого узла которого выполняется **свойство упорядоченности**:

> Для любого узла $X$: все ключи в **левом** поддереве $X$ **меньше** ключа $X$, а все ключи в **правом** поддереве — **больше**.

## Структура узла

```cpp
struct Node {
    int key;
    Node* left;
    Node* right;
};
```

## Основные операции

### Поиск (Search)

```cpp
Node* search(Node* root, int key) {
    if (!root || root->key == key) return root;
    if (key < root->key) return search(root->left, key);
    else return search(root->right, key);
}
```

Сложность: $O(h)$, где $h$ — высота дерева.

### Вставка (Insert)

```cpp
Node* insert(Node* root, int key) {
    if (!root) return new Node{key, nullptr, nullptr};
    if (key < root->key)
        root->left = insert(root->left, key);
    else if (key > root->key)
        root->right = insert(root->right, key);
    return root;
}
```

### Удаление (Delete) — три случая

1. **Узел — лист:** просто удаляем
2. **Один потомок:** заменяем узел потомком
3. **Два потомка:** находим **преемника** (минимальный в правом поддереве), копируем его ключ в удаляемый узел, рекурсивно удаляем преемника

```cpp
Node* findMin(Node* root) {
    while (root->left) root = root->left;
    return root;
}

Node* remove(Node* root, int key) {
    if (!root) return nullptr;
    if (key < root->key)
        root->left = remove(root->left, key);
    else if (key > root->key)
        root->right = remove(root->right, key);
    else {
        if (!root->left) { Node* tmp = root->right; delete root; return tmp; }
        if (!root->right) { Node* tmp = root->left; delete root; return tmp; }
        Node* minRight = findMin(root->right);
        root->key = minRight->key;
        root->right = remove(root->right, minRight->key);
    }
    return root;
}
```

## Характеристики

| Случай | Высота $h$ | Сложность операций |
| :--- | :--- | :--- |
| **Сбалансированное** | $\lceil \log_2(n+1) \rceil$ | $O(\log n)$ |
| **Вырожденное** (как список) | $n$ | $O(n)$ |

### Самобалансирующиеся BST

- **AVL-дерево:** $\|h_{left} - h_{right}\| \leq 1$ (повороты при нарушении)
- **Красно-чёрное дерево:** балансировка через цвета узлов (используется в `std::map`, `std::set`)
- **B-дерево:** не бинарное; для дисковых операций (индексы БД)
