const fs = require('fs');
const path = require('path');

const burgerDir = 'c:\\Users\\VDias\\Downloads\\burger-blend-main\\Burger';

try {
    const files = fs.readdirSync(burgerDir).filter(file => file.endsWith('.json'));

    const results = [];

    files.forEach(file => {
        const filePath = path.join(burgerDir, file);
        const content = fs.readFileSync(filePath, 'utf8');
        try {
            const data = JSON.parse(content);
            // The JSON structure seems to be { "CategoryName": [ { "nome": "BurgerName", "gordura": { "tipo": "..." } } ] }
            // We need to iterate over the values of the root object

            Object.keys(data).forEach(category => {
                const burgers = data[category];
                if (Array.isArray(burgers)) {
                    burgers.forEach(burger => {
                        if (burger.gordura && burger.gordura.tipo) {
                            results.push({
                                file: file,
                                category: category,
                                burger: burger.nome,
                                fatType: burger.gordura.tipo
                            });
                        }
                    });
                }
            });

        } catch (e) {
            console.error(`Error parsing ${file}:`, e.message);
        }
    });

    console.log(JSON.stringify(results, null, 2));

} catch (err) {
    console.error('Error reading directory:', err);
}
