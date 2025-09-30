import { DateTime } from 'luxon';

// Ми будемо динамічно імпортувати JSON-файли
// Node.js підтримує динамічний імпорт JSON (завдяки "type": "module")
const loadTranslations = async (localeCode) => {
    try {
        const filePath = `./locales/${localeCode}.json`;
        // Динамічний імпорт повертає об'єкт { default: <JSON_CONTENT> }
        const { default: translations } = await import(filePath);
        return translations;
    } catch (error) {
        console.error(`Помилка завантаження перекладу для локалі ${localeCode}:`, error.message);
        // Повертаємо порожній об'єкт, щоб програма не впала
        return {}; 
    }
};

const demonstrateLocale = async (localeCode) => {
    // 1. Завантажуємо рядки інтерфейсу для обраної локалі
    const T = await loadTranslations(localeCode); 
    
    // 2. Отримуємо дату та встановлюємо локаль для Luxon
    const localizedDate = DateTime.local().setLocale(localeCode); 

    
    console.log(`\n======================================================`);
    // Використовуємо перекладений рядок для заголовка
    console.log(`🌍 ${T.title} (Код: ${localeCode})`);
    console.log(`======================================================`);
    
    // Використовуємо перекладений рядок для опису локалі
    console.log(`  ${T.current_locale}: ${localizedDate.locale}`);

    // Форматування дати:
    
    // 1. Формат dd-MM-yyyy (цифровий)
    console.log(`  ${T.format_title_1}: ${localizedDate.toFormat('dd-MM-yyyy')}`);

    // 2. Формат "Короткий Місяць День, Рік" (локалізована назва місяця)
    console.log(`  ${T.format_title_2}: ${localizedDate.toFormat('MMM dd, yyyy')}`);

    // 3. Формат "Повна назва дня тижня, Повна назва місяця" (повністю локалізовано)
    console.log(`  ${T.format_title_3}: ${localizedDate.toFormat('cccc, LLLL')}`);
};

const main = async () => {
    // Демонструємо для кожної мови
    const languages = ['en', 'de', 'uk', 'ru'];
    
    for (const lang of languages) {
        await demonstrateLocale(lang);
    }

    console.log("\n------------------------------------------------------");
};

main();