// index.js

import { DateTime } from 'luxon';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs/promises';

// Визначаємо поточну директорію для побудови абсолютного шляху
// Це необхідно для надійного читання файлів у середовищі ES Modules (import)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename); 

/**
 * Асинхронно завантажує переклади з JSON-файлу.
 * @param {string} localeCode - Код локалі (наприклад, 'uk', 'en').
 * @returns {object|null} Об'єкт перекладу або null у разі помилки.
 */
const loadTranslations = async (localeCode) => {
    try {
        // Будуємо абсолютний шлях до файлу перекладу
        const filePath = path.join(__dirname, 'locales', `${localeCode}.json`);
        
        // Читаємо вміст файлу
        const jsonContent = await fs.readFile(filePath, { encoding: 'utf8' });
        
        // Парсимо JSON
        return JSON.parse(jsonContent);

    } catch (error) {
        // Виводимо попередження про проблему з файлом
        console.warn(`Попередження: Не вдалося завантажити переклад для локалі ${localeCode}. Помилка: ${error.message}`);
        return null; 
    }
};

/**
 * Визначає підтримувану локаль на основі середовища користувача.
 * @param {string[]} supportedLocales - Масив кодів підтримуваних мов (e.g., ['en', 'uk'])
 * @returns {string} Підтримуваний код локалі або 'en' за замовчуванням.
 */
const getSystemLocale = (supportedLocales) => {
    // 1. Luxon найкраще визначає локаль середовища (наприклад, 'uk-UA')
    const systemLocale = DateTime.local().locale;
    
    // 2. Беремо лише першу частину локалі (наприклад, 'uk' з 'uk-UA')
    const baseLocale = systemLocale.split('-')[0];

    console.log(`\nВиявлена локаль системи (Luxon): ${systemLocale}`);
    
    // 3. Перевіряємо, чи підтримуємо ми цю локаль
    if (supportedLocales.includes(baseLocale)) {
        return baseLocale;
    }

    // 4. Якщо не підтримуємо, повертаємо англійську як запасний варіант
    console.warn(`Локаль '${baseLocale}' не підтримується. Використовуємо 'en' за замовчуванням.`);
    return 'en';
};


/**
 * Виводить локалізовані рядки інтерфейсу та форматовану дату.
 * @param {string} localeCode - Код локалі, який потрібно використовувати для виводу.
 */
const demonstrateLocale = async (localeCode) => {
    
    let T = await loadTranslations(localeCode); 
    let currentLang = localeCode;

    // 1. Логіка Fallback: Якщо потрібний переклад не завантажився, використовуємо англійську ('en')
    if (!T) {
        if (localeCode !== 'en') {
             console.warn(`Використовуємо 'en' як запасну мову, оскільки '${localeCode}' недоступна.`);
        }
        
        T = await loadTranslations('en');
        currentLang = 'en';
        
        // Критична перевірка: якщо навіть 'en' недоступна
        if (!T) {
             console.error("Критична помилка: Не знайдено жодного перекладу ('en').");
             return;
        }
    }
    
    // 2. Отримуємо дату та встановлюємо локаль для Luxon
    const localizedDate = DateTime.local().setLocale(currentLang); 

    
    console.log(`\n======================================================`);
    // Використовуємо перекладений рядок для заголовка
    console.log(`💻 ${T.title} (Вивід на мові: ${localizedDate.locale})`);
    console.log(`======================================================`);
    
    // Виводимо перекладені рядки та локалізовані дати
    console.log(`  ${T.current_locale}: ${localizedDate.locale}`);

    console.log(`  ${T.format_title_1}: ${localizedDate.toFormat('dd-MM-yyyy')}`);
    console.log(`  ${T.format_title_2}: ${localizedDate.toFormat('MMM dd, yyyy')}`);
    console.log(`  ${T.format_title_3}: ${localizedDate.toFormat('cccc, LLLL')}`);
};

const main = async () => {
    console.log("-> Скрипт запущено, починаємо роботу..."); 
    
    // Наші підтримувані мови (мають відповідати назвам файлів у locales/)
    const supported = ['en', 'de', 'uk', 'ru'];
    
    // Визначаємо локаль, яку має використовувати застосунок
    const targetLocale = getSystemLocale(supported);
    
    // Виводимо повідомлення лише цією однією мовою
    await demonstrateLocale(targetLocale);

    console.log("\n------------------------------------------------------");
};

// Запускаємо головну функцію і ловимо будь-які непередбачені помилки
main().catch(err => {
    console.error("\n⛔️ КРИТИЧНА ПОМИЛКА, яка призвела до аварійного завершення:");
    console.error(err);
    process.exit(1);
});