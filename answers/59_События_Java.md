# 59. Схема обработки событий в Java

**Дисциплина:** Объектно-ориентированное программирование [КИТ]

## Определение

**Событийно-ориентированное программирование (Event-Driven Programming)** — парадигма, в которой поток выполнения программы определяется **событиями** (действиями пользователя, сенсоров, сообщениями других программ).

## Модель делегирования событий в Java

Java использует **модель делегирования (Delegation Event Model):**

- **Источник события (Event Source)** — объект, генерирующий события (кнопка, окно, таймер)
- **Слушатель события (Event Listener)** — объект, реализующий интерфейс слушателя и ожидающий уведомлений
- **Событие (Event Object)** — объект, несущий информацию о событии

## Схема работы

```
[Источник] --генерирует--> [Событие] --передаёт--> [Слушатель.метод(event)]
    ↑                                                      |
    |--- слушатель регистрируется через addXxxListener()---|
```

### Пошагово

1. Слушатель **регистрируется** у источника: `source.addActionListener(listener)`
2. Пользователь совершает действие (клик, ввод текста)
3. Источник создаёт объект события (например, `ActionEvent`)
4. Источник вызывает соответствующий метод слушателя: `listener.actionPerformed(event)`
5. Слушатель выполняет код-обработчик

## Основные компоненты (Swing/AWT)

| Интерфейс слушателя | Метод | Событие | Источники |
| :--- | :--- | :--- | :--- |
| **ActionListener** | `actionPerformed(ActionEvent e)` | Нажатие кнопки, Enter в поле | `JButton`, `JTextField` |
| **MouseListener** | `mouseClicked/Pressed/Released/...` | Действия мыши | Любой компонент |
| **KeyListener** | `keyPressed/Released/Typed` | Нажатия клавиш | Компоненты с фокусом |
| **ItemListener** | `itemStateChanged(ItemEvent e)` | Изменение выбора | `JCheckBox`, `JComboBox` |
| **WindowListener** | `windowClosing/Opened/...` | Действия с окном | `JFrame`, `JDialog` |

## Пример

```java
import javax.swing.*;
import java.awt.event.*;

public class ButtonExample {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Пример");
        JButton button = new JButton("Нажми меня!");

        // Регистрация слушателя (через лямбду, Java 8+)
        button.addActionListener(e -> {
            JOptionPane.showMessageDialog(frame, "Кнопка нажата!");
        });

        frame.add(button);
        frame.setSize(300, 200);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setVisible(true);
    }
}
```

## Паттерн «Наблюдатель» (Observer)

Модель делегирования событий в Java — реализация паттерна **Наблюдатель**:
- **Subject (Observable)** — источник событий
- **Observer** — слушатель
- Подписка: `addListener()`; уведомление: вызов метода слушателя

## Многопоточность и EDT

В Swing/AWT все UI-операции должны выполняться в **Event Dispatch Thread (EDT)**. Длительные операции следует выносить в фоновые потоки (`SwingWorker`, `Thread`).

```java
SwingUtilities.invokeLater(() -> {
    // код, выполняемый в EDT
    label.setText("Обновлено");
});
```
