export const translateTodo = (text: string): string => {
    // Exact matches for common DummyJSON initial tasks
    const map: Record<string, string> = {
        "Do something nice for someone I care about": "Hacer algo agradable por alguien especial",
        "Memorize the fifty states and their capitals": "Memorizar los cincuenta estados y sus capitales",
        "Watch a classic movie": "Ver una película clásica",
        "Contribute code or a monetary donation to an open-source software project": "Contribuir con código a un proyecto Open Source",
        "Solve a Rubik's cube": "Resolver un cubo de Rubik",
        "Bake pastries for me and neighbor": "Hornear pasteles",
        "Go see a Broadway production": "Ir a ver una producción de Broadway",
        "Write a thank you letter to an influential person in my life": "Escribir una carta de agradecimiento",
        "Invite some friends over for a game night": "Organizar noche de juegos con amigos",
        "Have a football scrimmage with some friends": "Jugar un partido con amigos",
        "Text a friend I haven't spoken to in a long time": "Escribir a un amigo lejano",
        "Organize pantry": "Organizar la despensa",
        "Buy a new house decoration": "Comprar decoración nueva para casa",
        "Plan a vacation I've always wanted to take": "Planear unas vacaciones soñadas",
        "Clean out car": "Limpiar el auto profundamente",
        "Draw and color a Mandala": "Dibujar y colorear un Mandala",
        "Create a cookbook with favorite recipes": "Crear recetario con mis platos favoritos",
        "Bake a pie with some friends": "Hacer una tarta con amigos",
        "Create a compost pile": "Crear abono orgánico",
        "Take a hike at a local park": "Ir de caminata al parque local",
        "Take a class at local community center that interests you": "Tomar clase en el centro comunitario local",
        "Research a topic interested in": "Investigar un tema de interés",
        "Plan a trip to another country": "Planear viaje a otro país",
        "Improve touch typing": "Mejorar la escritura sin mirar",
        "Learn Express.js": "Aprender Express.js",
        "Learn calligraphy": "Aprender caligrafía moderna",
        "Have a photo session with some friends": "Tomar sesión fotográfica con amigos",
        "Go to the gym": "Ir al gimnasio",
        "Make a new friend": "Hacer nuevos amigos",
        "Catch up with a friend over a lunch date": "Ponerse al día con amigo almorzando"
    };

    if (map[text]) return map[text];

    // Generic prefix translations fallback
    let translated = text;
    translated = translated.replace(/^Do /i, 'Hacer ');
    translated = translated.replace(/^Watch /i, 'Ver ');
    translated = translated.replace(/^Read /i, 'Leer ');
    translated = translated.replace(/^Write /i, 'Escribir ');
    translated = translated.replace(/^Learn /i, 'Aprender ');
    translated = translated.replace(/^Buy /i, 'Comprar ');
    translated = translated.replace(/^Create /i, 'Crear ');
    translated = translated.replace(/^Take /i, 'Tomar ');
    translated = translated.replace(/^Make /i, 'Hacer ');
    translated = translated.replace(/^Bake /i, 'Hornear ');
    translated = translated.replace(/^Go /i, 'Ir ');
    translated = translated.replace(/^Plan /i, 'Planear ');
    translated = translated.replace(/^Organize /i, 'Organizar ');
    translated = translated.replace(/^Clean /i, 'Limpiar ');
    translated = translated.replace(/^Cook /i, 'Cocinar ');
    translated = translated.replace(/^Research /i, 'Investigar ');
    translated = translated.replace(/^Improve /i, 'Mejorar ');
    translated = translated.replace(/^Solve /i, 'Resolver ');

    return translated;
};
