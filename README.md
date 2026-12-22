# Liikennemerkkien presidentti 🇫🇮

Короткий вертикальный ролик (9:16, 14 секунд) про три группы финских дорожных знаков. Объясняет **выдуманный** «президент дорожных знаков» в стиле новогоднего обращения.

> Персонаж выдуманный и не изображает реального человека. Голос реальных людей не используется.

## Идея: три группы знаков

| Форма | Значение | По-фински |
|---|---|---|
| 🔺 Треугольник (жёлтый фон, красная кайма) | Предупреждение | **VARO!**: берегись |
| ⭕ Красное кольцо | Запрет или ограничение | **EI SAA!**: нельзя |
| 🔵 Синий круг | Обязательное действие | **PAKKO!**: обязан |

Это шпаргалка только для трёх основных групп. Например, STOP, «Уступи дорогу» и информационные знаки в неё не входят.

## Сценарий и озвучка

| Секунды | На экране | Озвучка (FI) | Перевод |
|---|---|---|---|
| 0–2,5 | Все три знака | Hyvät kansalaiset! Kolme ryhmää. | Дорогие граждане! Три группы. |
| 2,5–5,5 | Знак «Лось» | Kolmio: varo! Hirvi ei lue merkkejä. | Треугольник: берегись! Лось знаки не читает. |
| 5,5–8,5 | Ограничение 50 | Punainen rengas: ei saa! Ei edes vähän. | Красное кольцо: нельзя! Даже чуть-чуть. |
| 8,5–11,5 | «Только прямо» | Sininen ympyrä: pakko! Ei äänestetä. | Синий круг: обязан! Голосования не будет. |
| 11,5–14 | Все три знака | Varo. Ei saa. Pakko. Kiitos! | Берегись. Нельзя. Обязан. Спасибо! |

Подача: торжественно и медленно, как новогоднее обращение. Юмор держится на контрасте серьёзного тона и простых правил.

---

## Вариант A: готовый 2D-ролик скриптом

Скрипт `make_video.py` рисует ролик целиком: 2D-анимацию (знаки выпрыгивают, президент жестикулирует, бежит лось, тормозит машина, вспышки между сценами) и звук (торжественная музыка и звуковые эффекты).

**Голос:**
- если в папке `voice/` лежат файлы `1.mp3` … `5.mp3` (или `.wav`, `.m4a`), по одному на сцену, скрипт вставит их, а рот президента будет двигаться под голос;
- если файлов нет, а установлен `espeak-ng`, скрипт сам озвучит текст роботизированным финским голосом;
- иначе в видео будут только музыка и эффекты.

**Сборка на GitHub:** файл `.github/workflows/video.yml` запускает скрипт. Вкладка **Actions → Render video → Run workflow**, готовое видео лежит в разделе **Artifacts**.

**Сборка на своём компьютере:**

```bash
pip install pillow numpy
# также нужен ffmpeg: https://ffmpeg.org/download.html
python make_video.py merkit_presidentti.mp4
```

Подписи и озвучка меняются в списке `SCENES` в начале скрипта.

---

## Вариант 3D: Тимо в Blender (бесплатно, на GitHub)

Президента зовут **Тимо**. Файлы `scene3d.py` и `compose3d.py` рендерят 3D-версию в Blender: у Тимо кружка кофе, табличка с именем, глаза следят за происходящим, тело пружинит. У знаков есть глаза: треугольник дрожит от лося, красный мотает «нет», синий подпрыгивает от ударов по столу. Сзади пресс-стена, на трибуне микрофоны. Звук, голос и подписи берутся из `make_video.py`.

**Запуск:** вкладка **Actions → Render 3D video → Run workflow**.
- С галочкой **Quick test**: быстрая проверка, 1 кадр в секунду, около 5–10 минут.
- Без галочки: полное плавное видео, около 30–60 минут.

Готовое видео лежит в **Artifacts → video-3d**.

---

## Вариант B: нейросеть (Higgsfield Genjutsu, Motion Transfer)

Genjutsu не генерирует видео с нуля: движения берутся из твоего видео, а персонаж и сцена перерисовываются.

### 1. Снять исходник (около 14 секунд)

Камера неподвижна, вертикально, видно по пояс, стоишь за столом как за трибуной. Говори текст вслух, чтобы двигались губы.

| Секунды | Движение |
|---|---|
| 0–2,5 | Развести руки |
| 2,5–5,5 | Нарисовать в воздухе треугольник |
| 5,5–8,5 | Покачать пальцем «нет» |
| 8,5–11,5 | Хлопнуть ладонью по столу |
| 11,5–14 | Кивок и лёгкий поклон |

### 2. Картинка персонажа (любой генератор изображений)

```text
Original 2D cartoon character, a fictional "President of Road Signs": friendly elderly man with grey hair and round glasses, dark navy suit, white shirt, blue tie, standing behind a wooden podium, waist-up, facing camera, solemn but funny expression. Background: formal hall with a plain blue-and-white flag (no real national symbols, no emblems). Flat vector illustration, bold clean outlines, simple cel shading, bright colors, no 3D, vertical 9:16, no text. Not resembling any real person.
```

### 3. Промпт для Genjutsu

Сверху загрузи своё видео, в Attachments добавь картинку персонажа.

```text
Replace me with the 2D cartoon president from the reference image. Keep my gestures, lip movements, timing and camera exactly. Redraw the whole video in flat 2D animation with bold outlines and simple cel shading, no 3D or photorealism. Setting: a formal speech hall, wooden podium, plain blue-and-white flag behind him. Solemn New Year's address mood, warm lighting. Leave empty space in the upper half of the frame. Vertical 9:16. No on-screen text, no road signs.
```

Перед Generate проверь, включён ли переключатель бесплатных генераций.

### 4. Монтаж (CapCut)

- Знаки и подписи накладывай сам, а не через нейросеть: она искажает знаки.
- Верхняя половина кадра: знак и подпись (KOLMIO = VARO!, PUNAINEN RENGAS = EI SAA!, SININEN YMPYRÄ = PAKKO!).
- В финале все три знака рядом.

---

## Голос

- **ElevenLabs**: Text to Speech, вставить финский текст по фразам, выбрать спокойный низкий мужской голос.
- **Clipchamp**: озвучка и монтаж в одном месте.
- **Kapwing**: работает, но на бесплатном аккаунте ставит водяной знак.
- Или записать свой голос.

Не клонируй голос реального человека. Перед публикацией проверь условия использования сервиса.

## Публикация

- В TikTok отметь, что контент сделан с помощью ИИ, если использовал нейросеть.
- Хэштеги: `#liikennemerkit #ajokortti #autokoulu #suomi #liikenne`

## Файлы

| Файл | Что это |
|---|---|
| `README.md` | Этот гайд |
| `make_video.py` | Скрипт, который рисует 2D-ролик со звуком |
| `.github/workflows/video.yml` | Инструкция, по которой GitHub сам собирает видео |
| `scene3d.py`, `compose3d.py` | 3D-версия с Тимо (Blender) |
| `.github/workflows/video3d.yml` | Инструкция для сборки 3D-видео |
| `voice/1.mp3` … `voice/5.mp3` | (по желанию) твоя озвучка по сценам |


