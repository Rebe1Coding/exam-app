# 61. Формы HTML. Текстовые поля, списки, радио кнопки, чек боксы, кнопки

**Дисциплина:** Разработка пользовательского WEB интерфейса [КИТ]

## Определение

**HTML-форма** (`<form>`) — элемент для сбора и отправки данных от пользователя на сервер.

## Базовая структура

```html
<form action="/submit" method="POST">
    <!-- Элементы формы -->
    <button type="submit">Отправить</button>
</form>
```

| Атрибут `<form>` | Значение | Описание |
| :--- | :--- | :--- |
| `action` | URL | Куда отправлять данные |
| `method` | GET / POST | HTTP-метод |
| `enctype` | `application/x-www-form-urlencoded`, `multipart/form-data` | Тип кодирования |

## Текстовые поля

```html
<!-- Однострочное -->
<input type="text" name="username" placeholder="Введите имя"
       required minlength="3" maxlength="50">

<!-- Пароль -->
<input type="password" name="pass" required>

<!-- Многострочное -->
<textarea name="comment" rows="5" cols="40" placeholder="Комментарий"></textarea>

<!-- Email, Число, Дата -->
<input type="email" name="email" required>
<input type="number" name="age" min="1" max="120">
<input type="date" name="birthday">
```

## Списки (выпадающие)

```html
<select name="country">
    <option value="">Выберите страну...</option>
    <option value="ru">Россия</option>
    <option value="us">США</option>
</select>

<!-- Множественный выбор -->
<select name="interests" multiple size="4">
    <option value="sport">Спорт</option>
    <option value="music">Музыка</option>
</select>

<!-- Список с подсказками (datalist) -->
<input list="browsers" name="browser">
<datalist id="browsers">
    <option value="Chrome">
    <option value="Firefox">
</datalist>
```

## Радио-кнопки (Radio Buttons)

Позволяют выбрать **один** вариант из группы (с одинаковым `name`):

```html
<fieldset>
    <legend>Пол:</legend>
    <input type="radio" id="male" name="gender" value="male" checked>
    <label for="male">Мужской</label>
    <input type="radio" id="female" name="gender" value="female">
    <label for="female">Женский</label>
</fieldset>
```

## Чек-боксы (Checkboxes)

Позволяют выбрать **несколько** вариантов:

```html
<fieldset>
    <legend>Интересы:</legend>
    <input type="checkbox" id="sport" name="interest" value="sport">
    <label for="sport">Спорт</label>
    <input type="checkbox" id="music" name="interest" value="music" checked>
    <label for="music">Музыка</label>
</fieldset>
```

## Кнопки

```html
<button type="submit">Отправить</button>
<button type="reset">Очистить</button>
<button type="button">Нажми меня</button>
<input type="submit" value="Отправить">
```

## Другие элементы

| Элемент | Описание |
| :--- | :--- |
| `<input type="file">` | Выбор файла |
| `<input type="hidden">` | Скрытое поле |
| `<input type="range">` | Ползунок |
| `<input type="color">` | Выбор цвета |
| `<label>` | Подпись к элементу |
| `<fieldset>`, `<legend>` | Группировка элементов |

## Атрибуты валидации

| Атрибут | Описание |
| :--- | :--- |
| `required` | Поле обязательно |
| `min` / `max` | Мин. / макс. значение |
| `minlength` / `maxlength` | Мин. / макс. длина текста |
| `pattern` | Регулярное выражение |
| `placeholder` | Текст-подсказка |
| `disabled` | Отключить элемент |
| `readonly` | Только для чтения |
